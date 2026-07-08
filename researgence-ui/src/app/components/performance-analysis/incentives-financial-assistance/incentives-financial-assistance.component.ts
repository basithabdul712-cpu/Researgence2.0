import { Component, ElementRef, HostListener, OnInit, ViewChild } from '@angular/core';
import { AdminclientService } from '../../adminclient/adminclient.service';
import { AuthService } from 'src/app/shared/services/firebase/auth.service';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonsearchService } from 'src/app/shared/services/commonsearch.service';
import { MenuService } from 'src/app/shared/services/menu.service';
import { HttpClient } from '@angular/common/http';
import { FacultiesService } from '../../faculties/faculties.service';
import { ExcelExportService } from 'src/app/shared/services/excel.service';

@Component({
  selector: 'app-incentives-financial-assistance',
  templateUrl: './incentives-financial-assistance.component.html',
  styleUrls: ['./incentives-financial-assistance.component.scss', './../../../../assets/given/newcss/style.css']
})
export class IncentivesFinancialAssistanceComponent implements OnInit {

  @ViewChild('blueheader') blueheader!: ElementRef<HTMLElement>;

  public universityList: any;
  public userName: string;
  public universityName: any;
  public universityId: string = "";
  public fill: any;
  public user: any = []
  isMenuOpen: boolean;
  dataList: any;
  list: any[] = [];
  masterSelected: boolean;
  checklist: any[] = [];
  checkedList: any;
  selectedDataList: any[] = [];

  // support="12";
  pdfNew: any;
  universityFilter: any;
  name: string;
  data: any;
  university: any;
  page = 1;
  pageSize = 10;
  collectionSize: number = 0;
  pageSizes: any[] = ["10", "15", "20", "100"];
  pdfPath: any;
  tempPdf: string;
  //sort
  currentSortColumn: string;
  currentSortDirection: string;
  isAscending: any;
  dateA: any;
  dateB: any;
  Name: any;
  startrow: number = 0;
  endrow: number = 0;
  totalPages: number;
  roleName: any;
  stickyEnable: any;
  isScrolled: any;
  role: any;
  ActiontypeId: number = 0;
  isReadOnly: boolean = false;
  enableBox: boolean = false;
  popupAlert: string;
  crossRefValues: any;
  file: File | null = null;
  searchData: string = '';
  hideDrop: boolean = false;
  filterTitle: any;
  // UI filter bindings
  filterCamp: string = '';
  filterSchool: string = '';
  filterInst: string = '';
  filterFaculty: string = '';
  filterDepart: string = '';
  // whether the institute select has been clicked (enables department dropdown)
  filterInstClicked: boolean = false;

  userStatusFilter: any;
  filterdata: any;
  budget: any;
  layerDept: any;
  layerFaculty: any;

  layerFilter: any;
  layerInsSchCamDep: any;
  layerType: string = '';
  layerInst: any;
  layerSchool: any;
  layerCampus: any;
  tempUnivName: string | null = null;
  userRole: number = 0;
  layerList: any;
  schoolFilterId: any;
  instituteFilterId: any;
  deptFilterId: any;
  locationFilterId: any;
  userdetail: any;




  constructor(private service: AdminclientService, private authservice: AuthService, private route: ActivatedRoute, private search: CommonsearchService,
    private menuService: MenuService, private router: Router, private http: HttpClient, private facultyservice: FacultiesService, private excel: ExcelExportService) {

  }

  ngOnInit() {

    this.menuService.isMenuOpen$.subscribe((isOpen: boolean) => {
      this.isMenuOpen = isOpen;
    });

    this.user = this.authservice.getUserDetail();
    this.userRole = this.authservice.getProfileObs();
    this.userdetail = this.authservice.getUserDetail();

    this.Name = this.user['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'];
    this.tempUnivName = localStorage.getItem("clientUniv");

    this.layerType = this.userdetail?.LayerType;

    // Role Name
    this.role = JSON.parse(localStorage.getItem('RoleSelection') || '[]');

    const dataRole = this.role.filter((item: any) => item.roleId == this.userRole);

    if (dataRole.length > 0) {
      this.roleName = dataRole[0].roleName;
    }

    console.log('Role Name:', this.roleName);

    // Load Layer Type
    if (this.userRole == 12) {

      const tempUnivId = localStorage.getItem("NewUnivId");

      this.facultyservice.getLayerType(
        tempUnivId,
        this.userRole,
        this.user.UserId
      ).subscribe((x: any) => {

        this.layerList = x;
        this.layerType = x.layerType;

        this.loadFilterData(tempUnivId);

      });

    } else {

      this.loadFilterData(this.user.UniversityId);

    }

    // Incentives Data
    this.loadData();
  }

  // Called from template when a filter select changes
  filters(type: string) {
    // If institute changed, rebuild departments to show only those for the selected institute
    try {
      if (type === 'inst') {
        const instKey = (this.filterInst || '').toString().toLowerCase();
        // mark clicked state depending on whether institute selection exists
        this.filterInstClicked = instKey !== '';
        if (instKey === '') {
          // restore full department list
          const allDeptNames = [...new Set((this.layerFilter || []).map((i: any) => i.departmentName))].filter((n: any) => n);
          this.layerDept = allDeptNames.map((d: any) => ({ departmentName: d }));
        } else {
          const deptNames = [...new Set((this.layerFilter || [])
            .filter((i: any) => ((i.instituteName || i.institute) || '').toString().toLowerCase() === instKey)
            .map((i: any) => i.departmentName)
          )].filter((n: any) => n);
          this.layerDept = deptNames.map((d: any) => ({ departmentName: d }));
        }
      }
    } catch (err) {
      // ignore and proceed to filtering
      console.warn('filters rebuild error', err);
    }

    // Apply filters to data
    this.filterRecords();
  }
  loadFilterData(universityId: any) {

    this.facultyservice.getUnivLocSchInstDept(
      universityId,
      this.userRole,
      this.user.UserId,
      this.locationFilterId,
      this.schoolFilterId,
      this.instituteFilterId,
      this.deptFilterId
    ).subscribe((x: any) => {

      const payload: any[] = x || [];
      this.layerFilter = payload;

      console.log('Layer Filter:', x);

      if (
        this.layerType == '3LType1' ||
        this.layerType == '3LType2' ||
        this.layerType == '4LType1'
      ) {

        this.layerCampus = [...new Set(
          x.map((item: any) => item.locationName)
        )].filter(item => item);

      }

      else if (
        this.layerType == '4LType2' ||
        this.layerType == '3LType3'
      ) {

        this.layerSchool = [...new Set(
          x.map((item: any) => item.schoolName)
        )].filter(item => item);

      }

      else if (this.layerType == '2LType1') {

        this.layerInst = [...new Set(
          x.map((item: any) => item.instituteName)
        )].filter(item => item);

        console.log('Institutes:', this.layerInst);

      }

      else if (this.layerType == '2LType2') {

        this.layerDept = x.filter(
          (item: any) => item.departmentName
        );

        console.log('Departments:', this.layerDept);

      }

      // Ensure department list is populated for any layer types that show the Department dropdown
      const deptNames = [...new Set(payload.map((item: any) => item.departmentName))].filter((n: any) => n);
      if (deptNames.length && (
        this.layerType == '2LType1' ||
        this.layerType == '3LType1' ||
        this.layerType == '3LType2' ||
        this.layerType == '3LType3' ||
        this.layerType == '2LType2' ||
        this.layerType == '4LType1' ||
        this.layerType == '4LType2'
      )) {
        this.layerDept = deptNames.map((d: string) => ({ departmentName: d }));
      }

      // If department list is still empty but there are department names in payload, populate anyway
      if ((!this.layerDept || this.layerDept.length === 0) && deptNames.length) {
        this.layerDept = deptNames.map((d: string) => ({ departmentName: d }));
      }

    });
  }

  loadData() {
    this.facultyservice.ResearchIncentives(
      this.user.UniversityId,
      this.user.UserId,
      this.userRole
    ).subscribe((x: any) => {

      this.dataList = x.dataset;
      this.filterdata = x.dataset;
      this.budget = x.budget;

      // populate faculty list for the Faculty filter dropdown
      try {
        const facultyNames = [...new Set((x.dataset || []).map((d: any) => (d.facultyName || d.faculty || '').toString().trim()))].filter((n: any) => n);
        this.layerFaculty = facultyNames;
      } catch (err) {
        this.layerFaculty = [];
      }

      this.collectionSize = this.dataList.length;
      this.totalPages = Math.ceil(this.collectionSize / this.pageSize);

      this.startrow = (this.page - 1) * this.pageSize;
      this.endrow = Math.min(this.startrow + this.pageSize, this.collectionSize);

      console.log(this.dataList);
    });
  }


  onPageChange(page: number) {
    this.page = page;
    this.startrow = (page - 1) * this.pageSize;
    this.endrow = Math.min(this.startrow + this.pageSize, this.collectionSize);
  }

  @HostListener('window:scroll')
  onWindowScroll() {
    const scrollY = window.scrollY;
    if (this.blueheader) {
      const element = this.blueheader.nativeElement;
      if (scrollY >= 20) {
        element.classList.remove('bluebar_expand');
        element.classList.add('bluebar_collapse');
        this.stickyEnable = true;
      } else {
        element.classList.remove('bluebar_collapse');
        element.classList.add('bluebar_expand');
        this.stickyEnable = false;
      }
    }
  }


  exportexcel() {

    const exportData = (this.dataList || []).map((item, index) => ({
      // "S.No": index + 1,
      "Anurag Employee ID": item.employeeId,
      "Name of Faculty": item.facultyName,
      "Eligible Papers": item.totalEligiblePublications,
      "Faculty Incentive Value": `₹${item.facultyIncentiveValue}`,
      "Bonus": `₹${item.bonus}`,
      "Total Incentive Value": `₹${item.totalIncentiveValue}`,
      "Designation": item.designation,
      "Department": item.department,
      "Institute": item.institute,

    }));

    this.excel.exportPubMineExcel(
      exportData,
      "Research_Incentives_Report"
    );
  }
  clearFilter() {
    this.searchData = "";
    this.hideDrop = false;

    // Restore complete detailed list
    this.dataList = [...this.filterdata];

    // Clear UI filter selections
    this.filterCamp = '';
    this.filterSchool = '';
    this.filterInst = '';
    this.filterFaculty = '';
    this.filterDepart = '';
    this.filterInstClicked = false;

    // Rebuild department and faculty lists from the original layerFilter if available
    try {
      const deptNames = ([...new Set((this.layerFilter || []).map((item: any) => item.departmentName))].filter((n: any) => n) as string[]);
      this.layerDept = deptNames.length ? deptNames.map((d: string) => ({ departmentName: d })) : (this.layerDept || []);
    } catch (err) {
      // ignore
    }
    try {
      const facultyNames = [...new Set(((this.filterdata || []) as any[]).map((d: any) => (d.facultyName || d.faculty || '').toString().trim()))].filter((n: any) => n);
      this.layerFaculty = facultyNames;
    } catch (err) {
      // ignore
    }

    // Recalc pagination
    this.collectionSize = this.dataList.length;
    this.page = 1;
    this.startrow = 0;
    this.endrow = Math.min(this.pageSize, this.collectionSize);
  }

  // Export single faculty's data as an Excel file
  downloadFaculty(item: any) {
    if (!item) {
      return;
    }

    this.facultyservice
      .GetPublicationsIncentives(this.user.UniversityId, item.employeeId)
      .subscribe((res: any) => {

        const dataToExport = Array.isArray(res) ? res : (res.dataset || []);
        const exportData = dataToExport.map((pub: any) => ({
           "Author Verified Status": pub.authorVerifiedStatus,
  "Anurag Employee ID": item.employeeId, // from summary API
  "Faculty Name": pub.facultyName,
  "Designation": pub.designation,
  "Department": pub.department,
  "Institute": pub.institute,
  "Publication Title": pub.publicationTitle,
  "Source Title": pub.sourceTitle,
  "Article Type": pub.articleType,
  "Authors": pub.authors,
  "Publication Year": pub.publicationYear,

  "WOS Index": pub.wosIndex,
  "WOS Q Rank": pub.wosqRank,
  "SCImago H Index": pub.scimagOhIndex,

  "WOS Eligibility Criteria": pub.wosEligibilityCriteria ,
  "WOS Eligibility Amount": pub.wosEligibilityAmount,
  "WOS Incentive Value": pub.wosIncentiveValue,

  "Scopus Indexing": pub.scopusIndexing,
  "Scopus Q Rank": pub.scopusQRank,
  "Scopus Eligibility Amount": pub.scopusEligibilityAmount,
  "Scopus Incentive Value": pub.scopusIncentiveValue,

  "Other Research Outputs Eligibility Amount":
    pub.otherResearchOutputsEligibilityAmount,
  "Other Research Outputs Incentive Value":
    pub.otherResearchOutputsIncentiveValue,

  "Highest Incentive Value": pub.highestIncentiveValue,

  "Assigned Date": pub.assignedDate,
  "Publication Order": pub.publicationOrder,
  "Bonus": pub.bonus,
  "Faculty Incentive Value": pub.totalIncentiveValue,

  "Created Date": pub.createdDate,
  "Online Date": pub.onlineDate,
  "Print Date": pub.printDate,

  "Author Address": pub.authorAddress,

  "ISSN Print": pub.issnPrint,
  "ISSN Electronic": pub.issnElectronic,
  "ISBN": pub.isbn,

  "Web Link To Article": pub.weblinktoArticle,
  "DOI": pub.digitalObjectIdentifier,

  "Article Type Label": pub.articleTypeLabel
        }));

        const fileName = `Research_Incentives_${item.employeeId}_${item.facultyName}`;

        this.excel.exportPubMineExcel(exportData, fileName);
      });
  }
  filterRecords() {
    // Fetch fresh data then apply UI filters (campus/school/institute/department/search)
    this.facultyservice.ResearchIncentives(
      this.user.UniversityId,
      this.user.UserId,
      this.userRole
    ).subscribe((x: any) => {
      const raw: any[] = x?.dataset || [];
      // keep master copy
      this.filterdata = raw;
      // update faculty list from fresh data
      try {
        const facultyNames = [...new Set((raw || []).map((d: any) => (d.facultyName || d.faculty || '').toString().trim()))].filter((n: any) => n);
        this.layerFaculty = facultyNames;
      } catch (err) {
        this.layerFaculty = [];
      }
      // apply filters
      let data = [...raw];

      if (this.filterCamp && this.filterCamp !== '') {
        data = data.filter(d => (d.locationName || d.campus || '').toString().toLowerCase() === this.filterCamp.toString().toLowerCase());
      }



      if (this.filterSchool && this.filterSchool !== '') {
        data = data.filter(d => (d.schoolName || '').toString().toLowerCase() === this.filterSchool.toString().toLowerCase());
      }

      if (this.filterInst && this.filterInst !== '') {
        data = data.filter(d => ((d.instituteName || d.institute) || '').toString().toLowerCase() === this.filterInst.toString().toLowerCase());
      }

      if (this.filterFaculty && this.filterFaculty !== '') {
        data = data.filter(d => ((d.facultyName || d.faculty) || '').toString().toLowerCase() === this.filterFaculty.toString().toLowerCase());
      }

      if (this.filterDepart && this.filterDepart !== '') {
        data = data.filter(d => ((d.departmentName || d.department) || '').toString().toLowerCase() === this.filterDepart.toString().toLowerCase());
      }

      // optional free-text search (faculty name or employee id)
      if (this.searchData && this.searchData.toString().trim() !== '') {
        const q = this.searchData.toString().toLowerCase();
        data = data.filter(d => (
          (d.facultyName || '').toString().toLowerCase().includes(q) ||
          (d.employeeId || '').toString().toLowerCase().includes(q)
        ));
      }

      // update view
      this.dataList = data;
      this.budget = x?.budget;
      this.collectionSize = this.dataList.length;
      this.page = 1;
      this.startrow = 0;
      this.endrow = Math.min(this.pageSize, this.collectionSize);
    });
  }

  sort(columnName: string) {
    if (this.currentSortColumn === columnName) {
      this.currentSortDirection = this.currentSortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.currentSortDirection = 'asc';
    }
    this.currentSortColumn = columnName;
    this.dataList.sort((a: any, b: any) => {
      if (a[columnName] < b[columnName]) {
        return this.currentSortDirection === 'asc' ? -1 : 1;
      } else if (a[columnName] > b[columnName]) {
        return this.currentSortDirection === 'asc' ? 1 : -1;
      } else {
        return 0;
      }
    });
  }

  sortdate(columnName: string) {
    if (this.currentSortColumn === columnName) {
      this.currentSortDirection = this.currentSortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.currentSortDirection = 'asc';
    }
    this.currentSortColumn = columnName;

    this.dataList.sort((a: any, b: any) => {
      const dateA = new Date(a[columnName]);
      const dateB = new Date(b[columnName]);

      if (dateA < dateB) {
        return this.currentSortDirection === 'asc' ? -1 : 1;
      } else if (dateA > dateB) {
        return this.currentSortDirection === 'asc' ? 1 : -1;
      } else {
        return 0;
      }
    });
  }

  onPageSizeChange(size: string) {
    this.page = 1;
    this.pageSize = Number(size);
    this.endrow = this.pageSize + this.startrow;
    this.loadData();

  }
  changeTitle(x: string) {

    if (x == "") {
      this.hideDrop = false;

    }
    else {
      this.hideDrop = true;
      this.filterTitle = this.data.filter((e: any) =>
        e.universityName.toLowerCase().includes(x.toLowerCase())
      );
      if (this.filterTitle.length === 0) {
        this.searchData = x;
        this.hideDrop = false;
      }
      this.hideDrop = this.searchData.length > 0;
    }

  }

  onSelectTitle(universityId: string, universityName: string) {

    this.searchData = universityName;
    this.hideDrop = false;

  }
  //    goToFaculty() {
  //    this.router.navigate(["/facultyProfiles/"+this.user.UserId])
  // }
}





