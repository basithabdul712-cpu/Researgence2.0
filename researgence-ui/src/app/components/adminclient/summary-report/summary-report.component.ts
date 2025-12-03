import { Component, ElementRef, HostListener, OnInit, ViewChild } from '@angular/core';
import { AdminclientService } from '../adminclient.service';
import { AuthService } from 'src/app/shared/services/firebase/auth.service';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonsearchService } from 'src/app/shared/services/commonsearch.service';
import { GeneralApiService } from '../../general-api.service';
import { ExcelExportService } from 'src/app/shared/services/excel.service';
import { HttpClient } from '@angular/common/http';
import { NumberToWordsService } from 'src/app/shared/services/numbertorupees.service';

import { ProjectBasicDetail } from 'src/app/shared/model/projectPayload.model';
import { MenuService } from 'src/app/shared/services/menu.service';
import { FacultiesService } from '../../faculties/faculties.service';
import { environment } from 'src/environments/environment';
import { forkJoin } from 'rxjs';
import * as XLSX from 'xlsx';
 
@Component({
  selector: 'app-summary-report',
  templateUrl: './summary-report.component.html',
  styleUrls: ['./summary-report.component.scss','./../../../../assets/given/newcss/style.css']
})
export class SummaryReportComponent implements OnInit {
 @ViewChild('blueheader') blueheader!: ElementRef<HTMLElement>;
 
  public universityList:any;
  public userName:string;
  public universityName:any;
  public universityId:string="";
  public fill:any;
  public user:any=[]
  isMenuOpen:boolean;
  dataList:any[]=[];
  list:any[]=[];
  masterSelected:boolean;
  checklist:any[]=[];
  checkedList:any;
  selectedDataList: any[] = [];
  supportAdmin="11";
  support="12";
  pdfNew:any;
  universityFilter:any;
  name: string;
  data: any;
  university: any;
  page=1;
  pageSize = 10;
collectionSize:number=0;
  pageSizes: any[] = ["10","15","20","100"];
  pdfPath:any;
  tempPdf:string;
   //sort
   currentSortColumn: string;
   currentSortDirection: string;
  isAscending: any;
  dateA:any;
  dateB:any;
  Name: any;
startrow:number=0;
endrow:number=0;
totalPages: number;
roleName: any;
stickyEnable: any;
isScrolled: any;
role: any;
ActiontypeId: number=0;
isReadOnly: boolean=false;
enableBox: boolean = false;
popupAlert:string;
crossRefValues:any;
file: File | null = null;
  
 
  constructor(private service:AdminclientService, private authservice:AuthService,private route: ActivatedRoute,private search: CommonsearchService,
    private menuService:MenuService, private router:Router, private http: HttpClient, private facultyservice: FacultiesService,private excel:ExcelExportService) {
    
    }
 
      ngOnInit() {
      
        
            this.menuService.isMenuOpen$.subscribe(isOpen => {
              this.isMenuOpen = isOpen;
            });
        
            this.user=this.authservice.getUserDetail();
            console.log(this.user);
            this.Name=this.user['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'];
            this.userName=this.authservice.getProfileObs();
             //For rolename getting
             this.authservice.RoleSelection(this.user.UniversityId,this.user.UserId).subscribe(x=>{
              this.role=x;
              const data=this.role.filter(item=> item.roleId==this.userName);
              this.roleName=data[0].roleName;
              console.log(this.roleName)
              }) 
 
 
            if(this.userName==this.supportAdmin){
            this.route.params.subscribe(params => {     
              this.universityId=params.univ;  
            });
          }
          // this.getList();
          // this.getItem();
          this.loadData();
            
            this.service.getUniversitytitle(this.user.UserId).subscribe(data => {
              this.data = data;
              console.log(this.data)
              if(this.userName==this.supportAdmin){
              this.university = this.data.filter(item => item.universityId == this.universityId);
              console.log(this.university);
                this.name = this.university[0].universityName;
                console.log(this.name)
              }        
            });  
        }
loadData() {
  forkJoin({
    summary: this.service.getSummary(this.userName, this.user.UserId),
    detailed: this.service.getSummarylist(this.userName, this.user.UserId)
  }).subscribe((result: { summary: any; detailed: any[] }) => {
 
    // Wrap the single object into an array for the first table
    this.list = result.summary ? [result.summary] : [];
 
    this.dataList = result.detailed || [];
 
    this.collectionSize = Math.max(this.list.length, this.dataList.length);
    this.startrow = 0;
    this.endrow = Math.min(this.pageSize, this.collectionSize);
 
    console.log("Summary data:", this.list);
    console.log("Detailed data:", this.dataList);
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
    const workbook = XLSX.utils.book_new();
 
    // Convert summary list (first table)
    // const summarySheet = XLSX.utils.json_to_sheet(this.list.map(sum => ({
    //   TotalAlerts: sum.totalAlerts,
    //   ExpiredCount: sum.expiredCount,
    //   CriticalCount: sum.criticalCount,
    //   HighCount: sum.highCount,
    //   MediumCount: sum.mediumCount,
    //   LowCount: sum.lowCount,
    //   NextExpiryDate: sum.nextExpiryDate,
    //   NextExpiryDays: sum.nextExpiryDays
    // })));
 
    // Convert detailed list (second table)
    const detailedSheet = XLSX.utils.json_to_sheet(this.dataList.map(item => ({
      UniversityId: item.universityId,
      UniversityName: item.universityName,
      PlanTypeId: item.planTypeId,
      DaysLeft: item.daysLeft,
      AlertLevel: item.alertLevel,
      AlertColor: item.alertColor,
      AlertMessage: item.alertMessage,
      IsExpired: item.isExpired,
      IsCritical: item.isCritical,
      StartDate: item.startDate,
      EndDate: item.endDate,
      CurrentDate: item.currentDate
    })));
 
    //XLSX.utils.book_append_sheet(workbook, summarySheet, 'Rfs_Summary_List');
    XLSX.utils.book_append_sheet(workbook, detailedSheet, 'Rfs_Detailed_List');
    XLSX.writeFile(workbook, 'Subscription_Summary_Report.xlsx');
  }
}