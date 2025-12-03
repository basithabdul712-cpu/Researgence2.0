import { Component, ElementRef, HostListener, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonsearchService } from 'src/app/shared/services/commonsearch.service';
import { ExcelExportService } from 'src/app/shared/services/excel.service';
import { AuthService } from 'src/app/shared/services/firebase/auth.service';
import { MenuService } from 'src/app/shared/services/menu.service';
import { AgGridComponent } from '../../faculties/faculty-compare/ag-grid/ag-grid.component';
import { FacultiesService } from '../../faculties/faculties.service';
import { FacultyCompareData } from '../../faculties/faculty-compare/facultycomparedata';
import { PrsKraRequest } from './prs-kra-request';

@Component({
  selector: 'app-prs-kra-eligibility-list',
  templateUrl: './prs-kra-eligibility-list.component.html',
  styleUrls: ['./prs-kra-eligibility-list.component.scss','./../../../../assets/given/newcss/style.css', './../../../../assets/given/selected.css']
})
export class PRSKRAEligibilityListComponent implements OnInit {
@ViewChild(AgGridComponent) agGridComponent!: AgGridComponent;
      filterdata:boolean=false;
      @ViewChild('blueheader') blueheader!: ElementRef<HTMLElement>;
      stickyEnable:any;
      selectedCamp:string="AllCampus";
      campus:any;
      facultiespub:any;
      searchText: string = '';
      //sort
      currentSortColumn: string;
      currentSortDirection: string;
     // facultiesListdata: any;
      //paginate
      page:number=1;
      pageSize:number=20;
      pageSizes: any[] = ["10","15","20","100"];
      // displayedFaculties: any;
      userdetail:any;
      layerType:any;
      userRole:any;
      user: any;
      filterDepart:string;
      filterInst:string;
      filterCamp:string;
      filterSchool:string;
      isMenuOpen: boolean ;
      value:any;
      totalPages: number;
      tcollectionSize: number = 0;
      tpage: number = 1;
      startrow:number=0;
      endrow:number=20;
      download:number=0;
      excelList:any;
      excelvalue:any;
      facultiespubs: any;
      roleId: any;
     PrsKraRequestObj!: PrsKraRequest;
 
      num: number=0;
      filtercondition: any;
      fromMonthYear: any;
      toMonthYear: any;
      currentYear = new Date().getFullYear();
      maxDate: Date = new Date(this.currentYear,11,31);
      Name:string;
      role:any;
      roleName:any;
      isScrolled: any;
      tempUnivName:any;
      //For layer
      layerFilter:any;
      layerCampus:any;
      layerSchool:any;
      layerInst:any;
      layerDept:any;
      layerInsSchCamDep:any;
      locationFilterId:number|null=null;
      schoolFilterId:number|null=null;
      instituteFilterId:number|null=null;
      deptFilterId:number|null=null;
      enablePic:boolean=false;
      layerList:any;
      enablSize:boolean=false;
      enableFilterText:boolean=false;
      deptGrpId:number|null =null;
locationid: number = 0;
schoolid: number = 0;
instituteid: number = 0;
deptid: number = 0;
deptGroupId: number = 0;
 
   gridData: any[] = [];
  columnDefs: any[] = [];            // defines column structure
  defaultColDef: any;    
  paginationPageSize = 10;           // number of rows per page
  loading = false;                   // loader for grid
  insertDataIntoGrid: any;
facultiesListdata: any[] = [];
  displayedFaculties: any[] = [];
  gridApi: any;
  // Example: keys in your filter object vs API properties
filterMap: { [key: string]: string } = {
  locationFilterId: 'locationId',
  schoolFilterId: 'schoolId',
  instituteFilterId: 'instituteId',
  deptFilterId: 'departmentId',
  deptGrpId: 'departmentGroupId'
};
  schoolList: any;
  schoolNameFromId: any;
  instituteNameFromId: any;
  deptNameFromId: any;
 
  
    constructor(public service:FacultiesService, private router:Router,private comSearch:CommonsearchService,
      private route: ActivatedRoute,private authservice:AuthService,
      private menuService: MenuService,private excel:ExcelExportService) { }
    
    ngOnInit() {  
  
      this.user=this.authservice.getUserDetail();
      this.userRole=this.authservice.getProfileObs();
      this.userdetail=this.authservice.getUserDetail();
      this.tempUnivName=localStorage.getItem("clientUniv");
      this.PrsKraRequestObj = new PrsKraRequest(
    this.user.UniversityId,
    this.userRole,
    this.user.UserId
  );
      this.layerType=this.userdetail.LayerType;
      this.getPrskra();
      if(this.userRole==12){
        var tempUnivId=localStorage.getItem("NewUnivId");
        this.service.getLayerType(tempUnivId,this.userRole,this.user.UserId).subscribe(x=>{
          console.log(x);      
          this.layerList=x;  
          this.layerType=this.layerList.layerType;
        });
      }
      this.Name = this.user['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'];
        //For rolename getting
        this.authservice.RoleSelection(this.user.UniversityId, this.user.UserId).subscribe(x => {
          this.role = x;
          const data = this.role.filter((item: { roleId: any; }) => item.roleId == this.userRole);
          this.roleName = data[0].roleName;
          console.log(this.roleName)
        })
        if(this.userRole==12){
          var tempUnivId=localStorage.getItem("NewUnivId");
          this.service.getUnivLocSchInstDept(tempUnivId,this.userRole,this.user.UserId,this.locationFilterId,this.schoolFilterId,this.instituteFilterId,this.deptFilterId).subscribe(x=>{
            this.layerFilter=x;
            console.log(x);  
            if(this.layerType=='3LType1'||this.layerType=='3LType2'||this.layerType=='4LType1'){
                this.layerInsSchCamDep=this.layerFilter;
                this.layerCampus=Array.from(new Set(this.layerFilter.map((item : any)=>item.locationName)))
                const filterData = (data: any[]) => {
                  return data.filter(item => item.locationName !== null);
                };
                this.layerCampus=filterData(this.layerCampus);
            }
            else if(this.layerType=='4LType2'||this.layerType=='3LType3'){
              this.layerInsSchCamDep=this.layerFilter;
              this.layerSchool=Array.from(new Set(this.layerFilter.map((item : any)=>item.schoolName)))
              const filterData = (data: any[]) => {
                return data.filter(item => item.schoolName !== null);
              };
              this.layerSchool=filterData(this.layerSchool);
            }
            else if(this.layerType=='2LType1'){
              this.layerInsSchCamDep=this.layerFilter;
              this.layerInst=Array.from(new Set(this.layerFilter.map((item : any)=>item.instituteName)))
              const filterData = (data: any[]) => {
                return data.filter(item => item.instituteName !== null);
              };
              this.layerInst=filterData(this.layerInst);
            }
            else if(this.layerType=='2LType2'){
              this.layerInsSchCamDep=this.layerFilter;
              this.layerDept=this.layerFilter;
              const filterData = (data: any[]) => {
                return data.filter(item => item.departmentName !== null);
              };
              this.layerDept=filterData(this.layerDept);
            }
          
          })
        }
        else{
          this.service.getUnivLocSchInstDept(this.user.UniversityId,this.userRole,this.user.UserId,this.locationFilterId,this.schoolFilterId,this.instituteFilterId,this.deptFilterId).subscribe(x=>{
            this.layerFilter=x;
            console.log(x);  
            if(this.layerType=='3LType1'||this.layerType=='3LType2'||this.layerType=='4LType1'){
                this.layerInsSchCamDep=this.layerFilter;
                this.layerCampus=Array.from(new Set(this.layerFilter.map((item : any)=>item.locationName)))
                const filterData = (data: any[]) => {
                  return data.filter(item => item.locationName !== null);
                };
                this.layerCampus=filterData(this.layerCampus);
            }
            else if(this.layerType=='4LType2'||this.layerType=='3LType3'){
              this.layerInsSchCamDep=this.layerFilter;
              this.layerSchool=Array.from(new Set(this.layerFilter.map((item : any)=>item.schoolName)))
              const filterData = (data: any[]) => {
                return data.filter(item => item.schoolName !== null);
              };
              this.layerSchool=filterData(this.layerSchool);
            }
            else if(this.layerType=='2LType1'){
              this.layerInsSchCamDep=this.layerFilter;
              this.layerInst=Array.from(new Set(this.layerFilter.map((item : any)=>item.instituteName)))
              const filterData = (data: any[]) => {
                return data.filter(item => item.instituteName !== null);
              };
              this.layerInst=filterData(this.layerInst);
            }
            else if(this.layerType=='2LType2'){
              this.layerInsSchCamDep=this.layerFilter;
              this.layerDept=this.layerFilter;
              const filterData = (data: any[]) => {
                return data.filter(item => item.departmentName !== null);
              };
              this.layerDept=filterData(this.layerDept);
            }
          
          })
     }
        //for accessing menuopen
        this.menuService.isMenuOpen$.subscribe((isOpen: boolean) => {
          this.isMenuOpen = isOpen;
        });
  
         this.getFacultyCompareDetails()
        //  this.getCompareExcelData() ;
  
    }
      
      sort(columnName: string) {
        if (this.currentSortColumn === columnName) {
          this.currentSortDirection = this.currentSortDirection === 'asc' ? 'desc' : 'asc';
        } else {
          this.currentSortDirection = 'asc';
        }
        this.currentSortColumn = columnName;
        this.facultiesListdata.sort((a: { [x: string]: number; }, b: { [x: string]: number; }) => {
          if (a[columnName] < b[columnName]) {
            return this.currentSortDirection === 'asc' ? -1 : 1;
          } else if (a[columnName] > b[columnName]) {
            return this.currentSortDirection === 'asc' ? 1 : -1;
          } else {
            return 0;
          }
        });
      }
  
 
          exportExcel() {
 
  let str = JSON.stringify(this.excelvalue);
 
  str = str.replace(/\"sNo\":/g, '"S.No":');
  str = str.replace(/\"employeeId\":/g, '"Emp ID":');
  str = str.replace(/\"name\":/g, '"Name of Faculty":');
  str = str.replace(/\"department\":/g, '"Department":');
  str = str.replace(/\"school\":/g, '"School":');
  str = str.replace(/\"institute\":/g, '"Institute":');
  str = str.replace(/\"campus\":/g, '"Campus":');
  str = str.replace(/\"articleType\":/g, '"Article Type":');
  str = str.replace(/\"titleOfPublication\":/g, '"Title of Publication":');
  str = str.replace(/\"nameOfSource\":/g, '"Name of Source":');
  str = str.replace(/\"authors\":/g, '"Authors":');
  str = str.replace(/\"scopus\":/g, '"Scopus":');
  str = str.replace(/\"webofScience\":/g, '"Web of Science":');
  str = str.replace(/\"impactFactor\":/g, '"Impact Factor":');
  str = str.replace(/\"publisherName\":/g, '"Publisher":');
  str = str.replace(/\"weblink\":/g, '"Weblink":');
  str = str.replace(/\"doi\":/g, '"DOI":');
  str = str.replace(/\"authorPosition\":/g, '"Author Position":');
  str = str.replace(/\"correspondingAuthor\":/g, '"Corresponding Author":');
  str = str.replace(/\"totalAuthorsCount\":/g, '"Total Authors":');
  str = str.replace(/\"totalHomeAuthorsCount\":/g, '"Home Authors":');
  str = str.replace(/\"authorSharePercentage\":/g, '"Author Share %":');
 
  this.excelvalue = JSON.parse(str);
 
  // Remove unwanted fields
  this.excelvalue.forEach((x: { $$index: any; universityId: any; userId: any; }) => {
    delete x.$$index;
    delete x.universityId;
    delete x.userId;
  });
 
  this.excel.exportAsExcelFile(this.excelvalue, "FACULTY_prs");
}
 
      
          // Service for excel
      // getCompareExcelData() {
        
      //   this.enableFilterText=false;
      //   this.user=this.authservice.getUserDetail();
      //   this.roleId=this.authservice.getProfileObs();
  
      //   if(this.roleId==12){  
      //     this.facultyCompareData.universityId = parseInt(localStorage.getItem("NewUnivId"));
      //   }
      //   else{
      //     this.facultyCompareData.universityId = this.user.UniversityId;
      //   }
       
      //   if(this.roleId==12){
      //     this.facultyCompareData.roleId = 6;
      //   }
      //   else{
      //     this.facultyCompareData.roleId = this.roleId;
      //   }
      //   this.facultyCompareData.loginUserId = this.user.UserId;  
      //    this.facultyCompareData.startRow = this.startrow;
        
      //   if(this.locationFilterId!=null||this.schoolFilterId!=null||this.instituteFilterId!=null||this.deptFilterId!=null){
      //       this.facultyCompareData.download = 0;
      //       this.facultyCompareData.filter = 1;
      //       this.facultyCompareData.endRow = this.facultiespub.totalRowCount;
      //     }
      //   else{
      //       this.facultyCompareData.download = 1;
      //       this.facultyCompareData.filter = 0;
      //       this.facultyCompareData.endRow = this.endrow;
      //     }
      //     this.enablePic=true;
      //   this.service.GetPRSKRAEligiblityList(this.user.UniversityId,this.userRole,this.user.UserId,this.locationid,this.schoolid,this.instituteid,this.deptid,this.deptGroupId)
      //     .subscribe(x => {
      //       this.excelList = x;
      //       this.excelvalue = this.excelList.dataList;
      //       console.log(this.excelvalue);
      //       this.enablePic=false;
      //       this.exportExcel();
      //     });
      // }
     getCompareExcelData() {
 
  this.enableFilterText = false;
  this.enablePic = true;
 
  // Load user details
  this.user = this.authservice.getUserDetail();
  this.roleId = this.authservice.getProfileObs();
 
  // Prepare request object based on API parameters
  this.PrsKraRequestObj = new PrsKraRequest(
    this.roleId === 12 ? parseInt(localStorage.getItem("NewUnivId")) : this.user.UniversityId,
    this.roleId === 12 ? 6 : this.roleId,
    this.user.UserId,
    this.locationFilterId,
    this.schoolFilterId,
    this.instituteFilterId,
    this.deptFilterId,
    this.deptGrpId
  );
 
  // API CALL
  this.service.getPsr(
    this.PrsKraRequestObj.UniversityId,
    this.PrsKraRequestObj.RoleId,
    this.PrsKraRequestObj.LoginUserId,
    this.PrsKraRequestObj.Locationid,
    this.PrsKraRequestObj.SchoolId,
    this.PrsKraRequestObj.InstituteId,
    this.PrsKraRequestObj.DepartmentId,
    this.PrsKraRequestObj.DepartmentGroupId
  )
  .subscribe(data => {
 
      // Ensure array
      this.excelList = Array.isArray(data) ? data : [];
      this.excelvalue = this.excelList;
 
      console.log("Excel Value:", this.excelvalue);
 
      this.enablePic = false;
 
      this.exportExcel();
  });
}
 
        dropvalue(e: any){
          console.log(e);
          this.pageSize=Number(e);
        }
  
        //For previous & next page
        onPaginationChange(page: number){
          this.page = page;
          this.updateDisplayedFaculties();
        }
  
        updateDisplayedFaculties(){
          const startIndex = (this.page - 1) * this.pageSize;
          const endIndex = startIndex + this.pageSize;
          this.displayedFaculties = this.facultiesListdata.slice(startIndex, endIndex);
        }
  
       getFacultyCompareDetails() {
 
  this.user = this.authservice.getUserDetail();
  this.roleId = this.authservice.getProfileObs();
 
  if (this.roleId == 12) {
    this.PrsKraRequestObj.universityId = parseInt(localStorage.getItem("NewUnivId"));
    this.PrsKraRequestObj.roleId = 6;
  } else {
    this.PrsKraRequestObj.universityId = this.user.UniversityId;
    this.PrsKraRequestObj.roleId = this.roleId;
  }
 
  this.PrsKraRequestObj.LoginUserId = this.user.UserId;
  // this.facultyCompareData.startRow = this.startrow;
  // this.facultyCompareData.endRow = 0;
  // this.facultyCompareData.download = 0;
  // this.facultyCompareData.filter = 0;
 
  this.service.getPsr(
    this.user.UniversityId,
    this.userRole,
    this.user.UserId,
    this.locationid,
    this.schoolid,
    this.instituteid,
    this.deptid,
    this.deptGroupId
  ).subscribe(
    (data) => {
      console.log("API Response:", data);
 
      // API gives array → assign directly
      this.facultiesListdata = Array.isArray(data) ? data : [];
 
      // total count = array length
      this.tcollectionSize = this.facultiesListdata.length;
 
      // show/hide NO DATA message
      this.num = this.tcollectionSize === 0 ? 0 : 1;
 
      // pagination
      this.totalPages = Math.ceil(this.tcollectionSize / this.pageSize);
 
      this.updateDisplayedFaculties();
    },
    (error) => {
      const errorUrl = this.router.createUrlTree(
        ['/apierror/error/handle'],
        { queryParams: { message: error.message } }
      ).toString();
 
      const newWindow = window.open(errorUrl, '_blank');
      newWindow.document.title = "Error Handling";
    }
  );
}
 
      onPageSizeChange(size: string) {
  this.enablSize = true;
 
  const pageSize = Number(size);
 
  // always reset to first page
  this.page = 1;
  this.pageSize = pageSize;
 
  // No endRow, no extra logic needed
}
 
      
    onPageChange(page: number) {
  this.tpage = Math.max(1, Math.min(page, this.totalPages));
 
  this.startrow = (this.tpage - 1) * this.pageSize;
  this.endrow = Math.min(this.startrow + this.pageSize, this.tcollectionSize);
 
  // Show only the paginated slice
  const pagedData = this.facultiesListdata.slice(this.startrow, this.endrow);
  if (this.gridApi) this.gridApi.setRowData(pagedData);
}
 
      onOpenCalendar(container: { monthSelectHandler: (event: any) => void; _store: { dispatch: (arg0: any) => void; }; _actions: { select: (arg0: any) => any; }; setViewMode: (arg0: string) => void; }) {
        container.monthSelectHandler = (event: any): void => {
          container._store.dispatch(container._actions.select(event.date));
        };     
        container.setViewMode('month');
      }
  
          getFromYear(data: any){
            var dateObject = new Date(this.fromMonthYear);
              var month = (dateObject.getMonth() + 1).toString().padStart(2, '0');
              var year = dateObject.getFullYear().toString();
              this.fromMonthYear = month + year;
              console.log(this.fromMonthYear);
              this.filters(data);
            
          }
  
          getToYear(data: any){
            var dateObject = new Date(this.toMonthYear);
            var month = (dateObject.getMonth() + 1).toString().padStart(2, '0');
            var year = dateObject.getFullYear().toString();
            this.toMonthYear = month + year;
            console.log(this.toMonthYear);
            this.filters(data);
          }
 
          getPrskra(){
            this.service.getPsr(this.user.UniversityId,this.userRole,this.user.UserId,this.locationid,this.schoolid,this.instituteid,this.deptid,this.deptGroupId).subscribe(x=>{
            this.layerFilter=x;
            console.log(x);  
            });
          }
  
          filters(val: string){
  
            if(val=="from"||val=="to"){
              if(this.fromMonthYear==null||this.fromMonthYear==undefined){
                this.fromMonthYear=null;
              }
              if(this.toMonthYear==null||this.toMonthYear==undefined){
                this.toMonthYear=null;
              }  
              console.log(this.fromMonthYear);
              
                }  
  
          if(val=="loc"){
              
            this.deptGrpId=null;
            if(this.filterCamp==""){
              this.locationFilterId=null;
             }
            else{
              const filterLoc=this.layerInsSchCamDep.filter((item: { locationName: string; }) => item.locationName===this.filterCamp);
              this.locationFilterId=filterLoc[0].locationId;
            }
            this.schoolFilterId=null;
            this.instituteFilterId=null;
            this.deptFilterId=null;
  
            this.service.getUnivLocSchInstDept(this.user.UniversityId,this.userRole,this.user.UserId,this.locationFilterId,this.schoolFilterId,this.instituteFilterId,this.deptFilterId).subscribe(x=>{
              console.log(x);
              if(this.layerType=="3LType1"){
              this.layerInst=x;
              this.layerInst=Array.from(new Set(this.layerInst.map((item : any)=>item.instituteName)))
              const filterData = (data: any[]) => {
                return data.filter(item => item.instituteName !== null);
              };
              this.layerInst=filterData(this.layerInst);
              }
              else if(this.layerType=="3LType2"){
                  this.layerDept=x;
                  const filterData = (data: any[]) => {
                    return data.filter(item => item.departmentName !== null);
                  };
                  this.layerDept=filterData(this.layerDept);
              }
              else if(this.layerType=="4LType2"||this.layerType=="3LType3"){
              this.layerSchool=x;
              this.layerSchool=Array.from(new Set(this.layerSchool.map((item : any)=>item.schoolName)))
              const filterData = (data: any[]) => {
                return data.filter(item => item.schoolName !== null);
              };
              this.layerSchool=filterData(this.layerSchool);
             }
            });
  
            }
  
            if(val=="scl"){
  
              this.deptGrpId=null;
              if(this.filterSchool==""){
                this.schoolFilterId=null;
              }
              else{
                 const schoolfilter=this.layerInsSchCamDep.filter((item: { schoolName: string; })=> item.schoolName===this.filterSchool);
                 this.schoolFilterId=schoolfilter[0].schoolId;
                 console.log(this.schoolFilterId)        
              }
              
              this.instituteFilterId=null;
              this.deptFilterId=null;
  
             this.service.getUnivLocSchInstDept(this.user.UniversityId,this.userRole,this.user.UserId,this.locationFilterId,this.schoolFilterId,this.instituteFilterId,this.deptFilterId).subscribe(x=>{
              console.log(x);
              this.layerInst=x;
              this.layerInst=Array.from(new Set(this.layerInst.map((item : any)=>item.instituteName)))
              const filterData = (data: any[]) => {
                return data.filter(item => item.instituteName !== null);
              };
              this.layerInst=filterData(this.layerInst);
            });          
        }   
  
            if(val=="inst"){
  
              this.deptGrpId=null;
                  if(this.filterInst==""){
                    this.instituteFilterId=null;
                  }
                else{      
                     
                  const instfilter=this.layerInsSchCamDep.filter((item: { instituteName: string; })=>item.instituteName===this.filterInst);
                  this.instituteFilterId=instfilter[0].instituteId;
                  }
  
                  this.deptFilterId=null;
  
                this.service.getUnivLocSchInstDept(this.user.UniversityId,this.userRole,this.user.UserId,this.locationFilterId,this.schoolFilterId,this.instituteFilterId,this.deptFilterId).subscribe(x=>{
                  this.layerDept=x;
                  const filterData = (data: any[]) => {
                    return data.filter(item => item.departmentName !== null);
                  };
                  this.layerDept=filterData(this.layerDept);
                });
  
            }
  
            if(val=="dept"){
                  if(this.filterDepart==""){
                    this.deptFilterId=null;
                  }
                else{
                  console.log(this.layerInsSchCamDep);
                  const deptfilter=this.layerInsSchCamDep.filter((item: { departmentName: string; })=>item.departmentName==this.filterDepart)
                  this.deptFilterId=deptfilter[0].departmentId;
                   
                  if(this.deptFilterId==0){
                    this.deptGrpId= deptfilter[0].departmentGroupId;
                  }
                  else{
                    this.deptGrpId=null;
                  }
                }
                this.service.getUnivLocSchInstDept(this.user.UniversityId,this.userRole,this.user.UserId,this.locationFilterId,this.schoolFilterId,this.instituteFilterId,this.deptFilterId).subscribe(x=>{
                  console.log(x);
                });
              }
            if (this.layerType == '3LType1' || this.layerType == '3LType2' || this.layerType == '4LType1') {
    if (!this.locationFilterId) {
      this.schoolFilterId = null;
      this.filterSchool = "";
      this.instituteFilterId = null;
      this.filterInst = "";
      this.deptFilterId = null;
      this.deptGrpId = null;
      this.filterDepart = "";
    }
  }
 
  if (this.layerType == '4LType2' || this.layerType == '3LType3') {
    if (!this.schoolFilterId) {
      this.instituteFilterId = null;
      this.filterInst = "";
      this.deptFilterId = null;
      this.deptGrpId = null;
      this.filterDepart = "";
    }
  }
 
  if (this.layerType == '2LType1') {
    if (!this.instituteFilterId) {
      this.deptFilterId = null;
      this.deptGrpId = null;
      this.filterDepart = "";
    }
  }
 
  // --- BUILD REQUEST OBJECT ---
  this.PrsKraRequestObj.UniversityId =
    this.roleId == 12
      ? parseInt(localStorage.getItem("NewUnivId"))
      : this.userdetail.UniversityId;
 
  this.PrsKraRequestObj.RoleId = this.roleId == 12 ? 6 : this.roleId;
  this.PrsKraRequestObj.LoginUserId = this.userdetail.UserId;
 
  this.PrsKraRequestObj.Locationid = this.locationFilterId;
  this.PrsKraRequestObj.SchoolId = this.schoolFilterId;
  this.PrsKraRequestObj.InstituteId = this.instituteFilterId;
  this.PrsKraRequestObj.DepartmentId = this.deptFilterId;
  this.PrsKraRequestObj.DepartmentGroupId = this.deptGrpId;
 
  
 
 
  console.log("Final Request Using PrsKraRequest:", this.PrsKraRequestObj);
}
          clearFilter(){
                     
  
              this.locationFilterId=null;
              this.schoolFilterId=null;
              this.instituteFilterId=null;
              this.deptFilterId=null;
              this.deptGrpId=null;
              this.fromMonthYear=null;
              this.toMonthYear=null;
  
              this.filterCamp="";
              this.filterSchool="";
              this.filterInst="";
              this.filterDepart="";
                          this.PrsKraRequestObj.UniversityId =
    this.roleId == 12
      ? parseInt(localStorage.getItem("NewUnivId"))
      : this.userdetail.UniversityId;
 
  this.PrsKraRequestObj.RoleId = this.roleId == 12 ? 6 : this.roleId;
  this.PrsKraRequestObj.LoginUserId = this.userdetail.UserId;
 
  this.PrsKraRequestObj.Locationid = this.locationFilterId;
  this.PrsKraRequestObj.SchoolId = this.schoolFilterId;
  this.PrsKraRequestObj.InstituteId = this.instituteFilterId;
  this.PrsKraRequestObj.DepartmentId = this.deptFilterId;
  this.PrsKraRequestObj.DepartmentGroupId = this.deptGrpId;
  
               // Scroll to top
               window.scrollTo(0, 0);
               //  To enable page load icon
                 this.enablePic=true;
                 this.enableFilterText=true;
  
              //       this.service.GetPRSKRAEligiblityList(this.user.UniversityId,this.userRole,this.user.UserId,this.locationid,this.schoolid,this.instituteid,this.deptid,this.deptGroupId).subscribe(data => {
              //         this.facultiespub = data;
              //       this.facultiesListdata = this.facultiespub.dataList;
              //       // To disable pageload icon
              //       this.enablePic=false;
              //       console.log(this.facultiesListdata);
              //       this.tcollectionSize = this.facultiespub.totalRowCount;
              //       if(this.tcollectionSize==0){
              //         this.num=0;
              //       }
              //       else{
              //         this.num=1;
              //       }
                    
              //     this.totalPages = Math.ceil(this.tcollectionSize / this.pageSize);
              //     this.tpage = Math.max(1, Math.min(this.tpage, this.totalPages));
              //     this.startrow = (this.tpage - 1) * this.pageSize;
              //     this.endrow = Math.min(this.startrow + this.pageSize, this.tcollectionSize);
               
              // });
             // Scroll to top
                 window.scrollTo(0, 0);
                 //  To enable page load icon
                   this.enablePic=true;
                   this.enableFilterText=true;
    
                      this.service.getPsr(this.user.UniversityId,this.userRole,this.user.UserId,this.locationid,this.schoolid,this.instituteid,this.deptid,this.deptGroupId).subscribe(data => {
                        this.facultiespub = data;
                      this.facultiesListdata = Array.isArray(data) ? data : [];
                      // To disable pageload icon
                      this.enablePic=false;
                      console.log(this.facultiesListdata);
                      this.tcollectionSize = this.facultiespub.totalRowCount;
                      if(this.tcollectionSize==0){
                        this.num=0;
                      }
                      else{
                        this.num=1;
                      }
                      
                    this.totalPages = Math.ceil(this.tcollectionSize / this.pageSize);
                    this.tpage = Math.max(1, Math.min(this.tpage, this.totalPages));
                    this.startrow = (this.tpage - 1) * this.pageSize;
                    this.endrow = Math.min(this.startrow + this.pageSize, this.tcollectionSize);
                 
                });
    
          }
//   filterRecords() {
//   window.scrollTo(0, 0);
 
//   this.enablePic = true;
//   this.enableFilterText = true;
 
//   this.service.GetPRSKRAEligiblityList(
//     this.user.UniversityId,
//     this.userRole,
//     this.user.UserId,
//     this.locationid,
//     this.schoolid,
//     this.instituteid,
//     this.deptid,
//     this.deptGroupId
//   ).subscribe(data => {
 
//     console.log("API Response:", data);
 
//     // FIX: API returns ARRAY, not object
//     this.facultiesListdata = Array.isArray(data) ? data : [];
 
//     this.enablePic = false;
 
//     // FIX: Count = array length
//     this.tcollectionSize = this.facultiesListdata.length;
 
//     this.totalPages = Math.ceil(this.tcollectionSize / this.pageSize);
//     this.tpage = Math.max(1, Math.min(this.tpage, this.totalPages));
 
//     this.startrow = (this.tpage - 1) * this.pageSize;
//     this.endrow = Math.min(this.startrow + this.pageSize, this.tcollectionSize);
 
//   });
// }
 
 
// this.service.GetPRSKRAEligiblityList(
//   this.user.UniversityId,
//   this.userRole,
//   this.user.UserId,
//   this.locationFilterId,
//   this.schoolFilterId,
//   this.instituteFilterId,
//   this.deptFilterId,
//   this.deptGrpId
// )
// .subscribe(data => {
 
//   console.log("API Response:", data);
 
//   this.facultiespub = data;
 
//   // ✔ FIX: API returns array directly
//   let list = Array.isArray(this.facultiespub) ? this.facultiespub : [];
 
//   console.log("Raw API list length:", list.length);
 
//   // TEMPORARY UI-side filter
//   list = list.filter(x =>
//     (!this.locationFilterId || x.locationId == this.locationFilterId) &&
//     (!this.schoolFilterId || x.schoolId == this.schoolFilterId) &&
//     (!this.instituteFilterId || x.instituteId == this.instituteFilterId) &&
//     (!this.deptFilterId || x.deptId == this.deptFilterId) &&
//     (!this.deptGrpId || x.deptGroupId == this.deptGrpId)
//   );
 
//   console.log("Filtered list length:", list.length);
 
//   this.facultiesListdata = list;
 
//   this.enablePic = false;
 
//   // PAGINATION
//   this.tcollectionSize = this.facultiesListdata.length;
//   this.num = this.tcollectionSize > 0 ? 1 : 0;
//   this.totalPages = Math.ceil(this.tcollectionSize / this.pageSize);
//   this.tpage = Math.max(1, Math.min(this.tpage, this.totalPages));
//   this.startrow = (this.tpage - 1) * this.pageSize;
//   this.endrow = Math.min(this.startrow + this.pageSize, this.tcollectionSize);
// });
 
 
 
filterRecords() {
  const req = this.PrsKraRequestObj;
  const layer = this.layerType;  // ⭐ take current university layer type
 
  this.enablePic = true;
 
  this.service.getPsr(
    req.UniversityId,
    req.RoleId,
    req.LoginUserId,
    req.Locationid,
    req.SchoolId,
    req.InstituteId,
    req.DepartmentId,
    req.DepartmentGroupId
  )
  .subscribe((data: any[]) => {
 
    if (!data || data.length === 0) {
      this.facultiesListdata = [];
      this.enablePic = false;
      return;
    }
 
    const mapped = data.map(x => ({
      ...x,
      locationName: x.campus ?? null,
      schoolName: x.school ?? null,
      instituteName: x.institute ?? null,
      departmentName: x.department ?? null,
      departmentGroupId: x.departmentGroupId ?? null
    }));
 
    this.facultiesListdata = mapped.filter(item => {
 
      // ⭐ APPLY FILTER BASED ON LAYER TYPE
      if ((layer === '4LType1' || layer === '4LType2') && this.filterCamp) {
        if (item.locationName !== this.filterCamp) return false;
      }
 
      if ((layer === '4LType1' || layer === '4LType2' || layer === '3LType1' || layer === '3LType3') && this.filterSchool) {
        if (item.schoolName !== this.filterSchool) return false;
      }
 
      if ((layer === '4LType1' || layer === '4LType2' || layer === '3LType1' || layer === '3LType3' || layer === '2LType1')
            && this.filterInst) {
        if (item.instituteName !== this.filterInst) return false;
      }
 
      if (this.filterDepart) {
        if (item.departmentName !== this.filterDepart) return false;
      }
 
      if (req.DepartmentGroupId && item.departmentGroupId !== req.DepartmentGroupId) {
        return false;
      }
 
      return true;
    });
 
    console.log("After frontend filter:", this.facultiesListdata);
    this.enablePic = false;
  });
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
  
          downloadCsv(): void {
            this.agGridComponent.exportToExcel('psr-eligibility');
          }  
    
}
  
  
 
 
 
 