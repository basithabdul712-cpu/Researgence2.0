import { Component, ElementRef, HostListener, OnInit, ViewChild } from '@angular/core';
import { FacultiesService } from '../faculties.service';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonsearchService } from 'src/app/shared/services/commonsearch.service';
import { ExcelExportService } from 'src/app/shared/services/excel.service';
import { AuthService } from 'src/app/shared/services/firebase/auth.service';
import { MenuService } from 'src/app/shared/services/menu.service';
import { AgGridComponent } from '../faculty-compare/ag-grid/ag-grid.component';
import {FacultyCompareData} from '../faculty-compare/facultycomparedata';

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
    facultiesListdata: any;
    //paginate
    page:number=1;
    pageSize:number=20;
    pageSizes: any[] = ["10","15","20","100"];
    displayedFaculties: any;
    userdetail:any;
    layerType:any;
    userRole:any;
    user: any;
    filterDepart:string;
    filterInst:string;
    filterCamp:string;
    filterSchool:string;
    isMenuOpen: boolean;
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
    facultyCompareData: FacultyCompareData = new FacultyCompareData();
    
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
  deptId: any;
  instituteid: any;
  schoolid: any;
  locationid: any;
  deptGroupid:any;
  gridData: any;
  UniversityId: any;
  RoleId: any;
  LoginUserId: any;
  DepartmentId: any;
  DepartmentGroupId: any;

  constructor(public service:FacultiesService, private router:Router,private comSearch:CommonsearchService,
    private route: ActivatedRoute,private authservice:AuthService,
    private menuService: MenuService,private excel:ExcelExportService) { }
  
  ngOnInit() {  
    
    this.user=this.authservice.getUserDetail();
    this.userRole=this.authservice.getProfileObs();
    this.userdetail=this.authservice.getUserDetail();
    this.tempUnivName=localStorage.getItem("clientUniv");

    this.getprs();

    this.layerType=this.userdetail.LayerType;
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
        const data = this.role.filter(item => item.roleId == this.userRole);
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
      this.menuService.isMenuOpen$.subscribe(isOpen => {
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
      this.facultiesListdata.sort((a, b) => {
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

          // this.getCompareExcelData();
          let str = JSON.stringify(this.excelvalue);
          str = str.replace(/\"rowNumber\":/g, '"Sl No.":');  
          str = str.replace(/\"employeeId\":/g, '"Emp ID":');
          str = str.replace(/\"authorName\":/g, '"Name of Faculty":');
          str = str.replace(/\"totalPubCount\":/g, '"Total":');
          str = str.replace(/\"scopusPubCount\":/g, '"SCS":');
          str = str.replace(/\"wosPubcount\":/g, '"WOS":');
          str = str.replace(/\"sciPubCount\":/g, '"SCI":');
          str = str.replace(/\"pubmedPubCount\":/g, '"PMD ":');
          str = str.replace(/\"ieeePubcount\":/g, '"IEEE":');
          str = str.replace(/\"abdcPubCount\":/g, '"ABDC":');
          str = str.replace(/\"ugccarePubcount\":/g, '"UGC CARE ":');
          str = str.replace(/\"ugccareGp1Pubcount\":/g, '"UGC CARE1":');
          str = str.replace(/\"gsPubCount\":/g, '"GSC":');
          str = str.replace(/\"scopusCitation\":/g, '"Citations SCS":');
          str = str.replace(/\"wosCitation\":/g, '"Citations WOS":');
          str = str.replace(/\"gsCitation\":/g, '"Citations GCS":');
          str = str.replace(/\"scopusHindex\":/g, '"h-Index SCS":');
          str = str.replace(/\"wosHindex\":/g, '"h-Index WOS":');
          str = str.replace(/\"gsHindex\":/g, '"h-Index GSC":');
          str = str.replace(/\"scopusI10index\":/g, '"i10 SCS ":');
          str = str.replace(/\"wosI10index\":/g, '"i10 WOS":');
          str = str.replace(/\"gsI10Index\":/g, '"i10 GSC ":');
          str = str.replace(/\"scopusAvgSNIP\":/g, '"Scopus Snip (AVG)":');
          str = str.replace(/\"scopusAvgCiteScore\":/g, '"Cite-Score SCS":');
          str = str.replace(/\"wosAvgImpFactor\":/g, '"Impact Factor WOS ":');
          str = str.replace(/\"scopusQ1\":/g, '"Q1 SCS ":');
          str = str.replace(/\"scopusQ2\":/g, '"Q2 SCS":');
          str = str.replace(/\"wosQ1\":/g, '"Q1 WOS ":');
          str = str.replace(/\"wosQ2\":/g, '"Q2 WOS":');
          str = str.replace(/\"journalCount\":/g, '"Journal":');
          str = str.replace(/\"conferenceCount\":/g, '"Conference" :');
          str = str.replace(/\"bookCount\":/g, '"Book":');
          str = str.replace(/\"bookChapterCount\":/g, '"Book-Chapter":');
          if(this.layerType=='3LType1'||this.layerType=='3LType2'||this.layerType=='4LType1'){
            str = str.replace(/\"location\":/g, '"Location ":');
          }
          if(this.layerType=='4LType1'||this.layerType=='4LType2'){
            str = str.replace(/\"school\":/g, '"School ":');
          }
          if(this.layerType=='2LType1'||this.layerType=='3LType1'||this.layerType=='3LType3'||this.layerType=='4LType1'||this.layerType=='4LType2'){
            str = str.replace(/\"institute\":/g, '"Institute":');

          }
          if(this.layerType=='2LType1'||this.layerType=='3LType1'||this.layerType=='3LType2'||this.layerType=='3LType3'||this.layerType=='2LType2'||this.layerType=='4LType1'||this.layerType=='4LType2'){
            str = str.replace(/\"department\":/g, '"Department":');
            }  
         
          this.excelvalue = JSON.parse(str);
          this.excelvalue.forEach((x) => {
            delete x.$$index;delete x.universityId;delete x.sNo;delete x.userId;delete x.department;delete x.institute;delete x.location;
            delete x.employeeId;delete x.authorName;
          });
      
          this.excel.exportAsExcelFile(this.excelvalue, "FACULTY COMPARE");

        }
    
        // Service for excel
    getCompareExcelData() {
      
      this.enableFilterText=false;
      this.user=this.authservice.getUserDetail();
      this.roleId=this.authservice.getProfileObs();

      if(this.roleId==12){  
        this.facultyCompareData.universityId = parseInt(localStorage.getItem("NewUnivId"));
      }
      else{
        this.facultyCompareData.universityId = this.user.UniversityId;
      }
     
      if(this.roleId==12){
        this.facultyCompareData.roleId = 6;
      }
      else{
        this.facultyCompareData.roleId = this.roleId;
      }
      this.facultyCompareData.loginUserId = this.user.UserId;  
       this.facultyCompareData.startRow = this.startrow;
      
      if(this.locationFilterId!=null||this.schoolFilterId!=null||this.instituteFilterId!=null||this.deptFilterId!=null){
          this.facultyCompareData.download = 0;
          this.facultyCompareData.filter = 1;
          this.facultyCompareData.endRow = this.facultiespub.totalRowCount;
        }
      else{
          this.facultyCompareData.download = 1;
          this.facultyCompareData.filter = 0;
          this.facultyCompareData.endRow = this.endrow;
        }
        this.enablePic=true;
      this.service.getPsr(this.user.UniversityId,this.userRole,this.user.UserId,this.locationid,this.schoolid,this.instituteid,this.deptId,this.deptGrpId)
        .subscribe(x => {
          this.excelList = x;
          this.excelvalue = this.excelList.dataList;
          console.log(this.excelvalue);
          this.enablePic=false;
          this.exportExcel();
        });
    }
    
      dropvalue(e){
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

        this.user=this.authservice.getUserDetail();
        this.roleId=this.authservice.getProfileObs();
        if(this.roleId==12){
          this.facultyCompareData.universityId = parseInt(localStorage.getItem("NewUnivId"));
        }
        else{
          this.facultyCompareData.universityId = this.user.UniversityId;
        }

        if(this.roleId==12){
          this.facultyCompareData.roleId = 6;  
        }
        else{
          this.facultyCompareData.roleId = this.roleId;  
        }
        
        this.facultyCompareData.loginUserId = this.user.UserId;  
        this.facultyCompareData.startRow = this.startrow;
        this.facultyCompareData.endRow = 0;
        this.facultyCompareData.download = 0;
        this.facultyCompareData.filter = 0;

        console.log(this.facultyCompareData);
        // this.service.getPsrReport(this.user.UniversityId,this.userRole,this.user.UserId,this.locationId,this.schoolId,this.instituteId,this.deptId,this.deptGrpId).subscribe(
        //   data => {
        //     console.log(data)
        //   this.facultiespubs = data;
        //   this.facultiespub=this.facultiespubs.dataList;
        //   this.facultiesListdata=this.facultiespub;
        //   console.log(this.facultiesListdata); 
        //   this.tcollectionSize = this.facultiespubs.totalRowCount;
        //   if(this.tcollectionSize==0){
        //     this.num=0;
        //    }
        //    else{
        //     this.num=1;
        //    }
        //   this.totalPages = Math.ceil(this.tcollectionSize / this.pageSize); 
        //   // Adjust Mpage to prevent it from exceeding totalpages
        //  this.tpage = Math.max(1, Math.min(this.tpage, this.totalPages));
        //   // Calculate the actual startRow and endRow based on Mpage and pageSize
        //  this.startrow = (this.tpage - 1) * this.pageSize;
        //  this.endrow = Math.min(this.startrow + this.pageSize, this.tcollectionSize);
        //   console.log(this.page);
          
        // },
        // (error) => {
        //   const errorUrl = this.router.createUrlTree(['/apierror/error/handle'], { queryParams: { message: error.message } }).toString();
        //   const newWindow = window.open(errorUrl, '_blank');
        //   newWindow.document.title = "Error Handling";
        // });
        this.service.getPsr(
  this.user.UniversityId,
  this.userRole,
  this.user.UserId,
  this.locationid,
  this.schoolid,
  this.instituteid,
  this.deptId,
  this.deptGroupid
).subscribe(
  (data) => {
    console.log("API Response:", data);
 
    // ✅ Directly assign data to facultiesListdata (since response is an array)
    this.facultiesListdata = data || [];
 
    // ✅ Use it for your grid
    this.gridData = this.facultiesListdata;
 
    // ✅ Set total count
    this.tcollectionSize = this.facultiesListdata.length;
 
    // ✅ If no data, handle flag
    this.num = this.tcollectionSize > 0 ? 1 : 0;
 
    // ✅ Pagination logic
    this.totalPages = Math.ceil(this.tcollectionSize / this.pageSize);
    this.tpage = Math.max(1, Math.min(this.tpage, this.totalPages));
 
    // ✅ Calculate visible row range
    this.startrow = (this.tpage - 1) * this.pageSize;
    this.endrow = Math.min(this.startrow + this.pageSize, this.tcollectionSize);
 
    console.log("Faculty List Data:", this.facultiesListdata);
    console.log("Total Records:", this.tcollectionSize);
  },
  (error) => {
    const errorUrl = this.router.createUrlTree(['/apierror/error/handle'], {
      queryParams: { message: error.message }
    }).toString();
    const newWindow = window.open(errorUrl, '_blank');
    newWindow.document.title = "Error Handling";
  }
);
      }

      onPageSizeChange(size: string){
        this.enablSize=true;
        if(Number(size)>100){
          this.facultyCompareData.endRow=this.tcollectionSize;
          this.page = 1; 
          this.pageSize = Number(size);
       }
        else{
          this.page = 1; 
          this.pageSize = Number(size);
          this.facultyCompareData.endRow=this.pageSize+this.startrow;
        }
      }
    
      onPageChange(page: number) {
        this.tpage = Math.max(1, Math.min(page, this.totalPages)); 
        
        if (this.tpage == 1) {
          this.facultyCompareData.startRow = 0;
        } else {
          this.facultyCompareData.startRow = (this.tpage - 1) * this.pageSize; 
        }
        this.facultyCompareData.endRow= Math.min(this.facultyCompareData.startRow + this.pageSize, this.tcollectionSize); 
        console.log(this.endrow);

        this.filterRecords();
        // if(this.filterdata==false){
        //   this.getFacultyCompareDetails();   
        // }
        // else
        // {
        //   this.filters(this.filtercondition);
        //   console.log(this.filtercondition);    
        // }
    }

    onOpenCalendar(container) {
      container.monthSelectHandler = (event: any): void => {
        container._store.dispatch(container._actions.select(event.date));
      };     
      container.setViewMode('month');
    }

        getFromYear(data){
          var dateObject = new Date(this.fromMonthYear);
            var month = (dateObject.getMonth() + 1).toString().padStart(2, '0'); 
            var year = dateObject.getFullYear().toString();
            this.fromMonthYear = month + year;
            console.log(this.fromMonthYear); 
            this.filters(data);
          
        }

        getToYear(data){
          var dateObject = new Date(this.toMonthYear);
          var month = (dateObject.getMonth() + 1).toString().padStart(2, '0'); 
          var year = dateObject.getFullYear().toString();
          this.toMonthYear = month + year;
          console.log(this.toMonthYear); 
          this.filters(data);
        }

        filters(val){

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
            const filterLoc=this.layerInsSchCamDep.filter(item => item.locationName===this.filterCamp);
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
               const schoolfilter=this.layerInsSchCamDep.filter(item=> item.schoolName===this.filterSchool);
               this.schoolFilterId=schoolfilter[0].schoolId;        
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
                   
                const instfilter=this.layerInsSchCamDep.filter(item=>item.instituteName===this.filterInst);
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
                const deptfilter=this.layerInsSchCamDep.filter(item=>item.departmentName==this.filterDepart)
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
            if(this.filterDepart==""&&this.filterInst==""&&this.filterCamp==""&&this.filterSchool==""){
              this.facultyCompareData.filter = 0;
              this.endrow=this.pageSize
            }
            else{
              this.facultyCompareData.filter = 1;
            }
              if(this.layerType=='3LType1'||this.layerType=='3LType2'||this.layerType=='4LType1'){ 
                if(this.locationFilterId==null){
                  this.schoolFilterId=null;
                  this.filterSchool="";
                  this.instituteFilterId=null;
                  this.filterInst="";
                  this.deptFilterId=null;
                  this.deptGrpId=null;
                  this.filterDepart="";
                  this.facultyCompareData.filter = 0;
                }
              }

              if(this.layerType=='4LType2'||this.layerType=='3LType3'){
                  if(this.schoolFilterId==null){
                    this.instituteFilterId=null;
                    this.filterInst="";
                    this.deptFilterId=null;
                    this.deptGrpId=null;
                    this.filterDepart="";
                    this.facultyCompareData.filter = 0;
                  }
              }

              if(this.layerType=='2LType1'){
                if(this.instituteFilterId==null){
                  this.deptFilterId=null;
                  this.deptGrpId=null;
                  this.filterDepart="";
                  this.facultyCompareData.filter = 0;
                }
              }

              if(this.roleId==12){
                this.facultyCompareData.universityId = parseInt(localStorage.getItem("NewUnivId"));
              }
              else{
                this.facultyCompareData.universityId = this.userdetail.UniversityId;
              }
              
              if(this.roleId==12){
                this.facultyCompareData.roleId = 6;
              }
              else{
                this.facultyCompareData.roleId = this.roleId;
              }            
                this.facultyCompareData.loginUserId = this.userdetail.UserId;
                this.facultyCompareData.locationId= this.locationFilterId;
                this.facultyCompareData.schoolId=this.schoolFilterId;
                this.facultyCompareData.instituteId= this.instituteFilterId;
                this.facultyCompareData.departmentId= this.deptFilterId; 
                this.facultyCompareData.departmentGroupId = this.deptGrpId;
                this.facultyCompareData.startRow = this.startrow;
                this.facultyCompareData.fromMonthYear=this.fromMonthYear;
                this.facultyCompareData.toMonthYear=this.toMonthYear;
                  this.facultyCompareData.endRow = 0;
                this.facultyCompareData.download = 0;
                console.log(this.facultyCompareData);

        }

        clearFilter(){
          if(this.roleId==12){
            this.facultyCompareData.universityId = parseInt(localStorage.getItem("NewUnivId"));
          }
          else{
            this.facultyCompareData.universityId = this.userdetail.UniversityId;
          }
          
          if(this.roleId==12){
            this.facultyCompareData.roleId = 6;
          }
          else{
            this.facultyCompareData.roleId = this.roleId;
          }            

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

            this.facultyCompareData.loginUserId = this.userdetail.UserId;
            this.facultyCompareData.locationId= this.locationFilterId;
            this.facultyCompareData.schoolId=this.schoolFilterId;
            this.facultyCompareData.instituteId= this.instituteFilterId;
            this.facultyCompareData.departmentId= this.deptFilterId; 
            this.facultyCompareData.departmentGroupId = this.deptGrpId;
            this.facultyCompareData.startRow = this.startrow;
            this.facultyCompareData.fromMonthYear=this.fromMonthYear;
            this.facultyCompareData.toMonthYear=this.toMonthYear;
            this.facultyCompareData.endRow = 0;
            this.facultyCompareData.download = 0;
            this.facultyCompareData.filter = 0;

             // Scroll to top
             window.scrollTo(0, 0);
             //  To enable page load icon
               this.enablePic=true;
               this.enableFilterText=true;

                  this.service.getPsr(this.user.UniversityId,this.userRole,this.user.UserId,this.locationid,this.schoolid,this.instituteid,this.deptId,this.deptGrpId)
                  .subscribe(data => {
                    this.facultiespub = data;
                  this.facultiesListdata = this.facultiespub.dataList;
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

        filterRecords(){
           
          // Scroll to top
               window.scrollTo(0, 0);
              //  To enable page load icon
                this.enablePic=true;
                this.enableFilterText=true;

                this.service.getPsr(this.user.UniversityId,this.userRole,this.user.UserId,this.locationid,this.schoolid,this.instituteid,this.deptId,this.deptGrpId).subscribe(data => {
                  this.facultiespub = data;
                this.facultiesListdata = this.facultiespub.dataList;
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
                console.log(this.page);
              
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
          this.agGridComponent.exportToExcel('FACULTY COMPARE');
        }  

        getprs(){
          this.service.getPsr(this.UniversityId,this.RoleId,this.LoginUserId,this.locationid,this.schoolid,this.instituteid,this.DepartmentId,this.DepartmentGroupId)
          .subscribe(x=>{this.layerFilter=x;
            console.log(x);
          })
        }
}