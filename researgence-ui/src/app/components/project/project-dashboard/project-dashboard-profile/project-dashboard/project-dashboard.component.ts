import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { GeneralApiService } from 'src/app/components/general-api.service';
import { AuthService } from 'src/app/shared/services/firebase/auth.service';
import { MenuService } from '../../../../../shared/services/menu.service';

@Component({
  selector: 'app-project-dashboard',
  templateUrl: './project-dashboard.component.html',
    styleUrls: ['../../../../../../assets/given/newcss/style.css','./project-dashboard.component.scss']
  })
export class ProjectDashboardComponent implements OnInit {

  isMenuOpen:boolean;
  userDetail:any;
  roleId:any;
  universityName:string;
  Name:string;
  role:any;
  roleName:any;
  levelId:Number=1;
  locationid:Number;
  schoolid:Number;
  instituteid:Number;
  deptid:Number;
  total:number=0;
  totalCountstop:any;
  totalCount:any;
  @Input() digits: any | 'auto' = 'auto';
  @Input() endCounterValue: number = 0;
  numbers: number[] = [];
  projCount:any;
  filteredValues:{departmentId:string;departmentName:string;departmentShortName:string;instituteId:string;instituteName:string;instituteShortName:string;layerLevel:string;layerTypeDesc:string;layerTypeName:string;locationId:string;locationName:string;locationShortName:string;schoolId:string;schoolName:string;schoolShortName:string;projectCount:number;totCount:number;universityId:string;universityName:string,departmentGroupId:string}[]=[];
  layerType:any;
  filteredItems:{layerTypeName:string;layerTypeDesc:string;layerLevel: string;universityId:string;locationId: string;schoolId:string;instituteId:string;departmentId:string;projectFundingAgencyName:string;stageLevelCount:string;totCount: string}[]=[];
  projDbCount:any;

  formattedDisplayChars: string[] = [];
  formattedSuffix: string = '';

  constructor(private router:Router,private menuService: MenuService, private authService:AuthService, private service:GeneralApiService) { }

  ngOnInit() {
          this.menuService.isMenuOpen$.subscribe(isOpen => {
            this.isMenuOpen = isOpen;
          });
          localStorage.removeItem("ProjDeptgroupId");
          this.userDetail=this.authService.getUserDetail();
          this.roleId=this.authService.getProfileObs();
          this.universityName= this.userDetail.University;
          this.Name=this.userDetail['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'];
          // this.authService.RoleSelection(this.userDetail.UniversityId,this.userDetail.UserId).subscribe(x=>{
          this.role=JSON.parse(localStorage.getItem('RoleSelection'));
          const data=this.role.filter(item=> item.roleId==this.roleId);
          this.roleName=data[0].roleName;
        // })
          this.service.getProjectDashboardByLayer(this.userDetail.UniversityId,this.roleId,this.userDetail.UserId,this.levelId,this.locationid,this.schoolid,this.instituteid,this.deptid,null).subscribe(x=>{
            console.log(x);
            this.projCount=x;
            this.filteredValues=this.projCount;
            this.totalCount=this.projCount[0].totCount;
            // this.endCounterValue=parseInt(this.totalCount);
                 this.extractSuffix(this.totalCount);
          this.endCounterValue = this.convertFormattedValue(this.totalCount);
            console.log(this.endCounterValue);
            if(this.totalCount){
            this.initializeCounter();
            }
            this.layerType=this.projCount[0].layerTypeName;
            console.log(this.layerType);
            this.service.getProjectDashboardByFundingAgency(this.userDetail.UniversityId,this.roleId,this.userDetail.UserId,this.levelId,this.locationid,this.schoolid,this.instituteid,this.deptid,null).subscribe(y=>{
              this.projDbCount=y;
                this.filteredItems=this.projDbCount;
            })
          })

     
          
                console.log("Original:", this.totalCount);
                console.log("Counter stops at:", this.endCounterValue);
                console.log("Suffix:", this.formattedSuffix);

    }

          initializeCounter() {
            const digits = this.digits === 'auto' || this.digits < String(this.endCounterValue).length ? String(this.endCounterValue).length : this.digits;
            // Set initial values
            let currentValue = 0;
            this.numbers = this.padNumber(currentValue, digits);
            // Start the counting process
            this.startCounting(currentValue);
          }

          private startCounting(currentValue: number): void {
            const endValue = this.endCounterValue;    
            let currentSpeed = 20;
                  if (endValue === 0) {
                    return;
                  }
                  else if (endValue - currentValue < 5) {
                    currentSpeed = 200;
                    currentValue += 1;
                  } else if (endValue - currentValue < 15) {
                    currentSpeed = 50;
                    currentValue += 1;
                  } else if (endValue - currentValue < 50) {
                    currentSpeed = 25;
                    currentValue += 3;
                  } 
                  else if (endValue - currentValue < 100) {
                    currentSpeed = 20;
                    currentValue += 5;
                  } 
                  else if (endValue - currentValue < 300) {
                    currentSpeed = 20;
                    currentValue += 10;
                  } 
                  else if (endValue - currentValue < 1000) {
                    currentSpeed = 15;
                    currentValue += 50;
                  }
                  else if (endValue - currentValue < 10000) {
                    currentSpeed = 10;
                    currentValue += 100;
                  }
                  else {
                    currentSpeed = 5;
                    currentValue += 1000;           
                  }
                  // Update current value
                  this.numbers = this.padNumber(currentValue, this.digits);
                  this.formatNumber(currentValue);
                  // Recursive call until the end value is reached
                  if (endValue !== currentValue) {
                    setTimeout(() => {
                      this.startCounting(currentValue);
                    }, currentSpeed);
                  }
          }

      private padNumber(num: number, width: number, z: string = '0'): number[] {
        let numStr = num + '';
        numStr = numStr.padStart(width, z);
        return numStr.split('').map(Number);
      }

      viewLevel(val,levelval,layer,name,groupId){

        if(layer=="2LType2"){
          localStorage.setItem("ProjDeptgroupId",groupId)
       }
        this.router.navigate(['/Project/Dashboard/level/'+val+'/'+levelval+'/'+layer+'/'+name]);             
      }

      convertFormattedValue(val: string): number {
    if (!val) return 0;
 
    val = val.toUpperCase().trim();
 
    let numericPart = parseFloat(val); // extracts 323.31
    if (isNaN(numericPart)) return 0;
 
    return Math.floor(numericPart); // 323
  }
 
  extractSuffix(val: string) {
    let raw = val.toUpperCase();
 
    if (raw.includes("CR")) this.formattedSuffix = "Cr";
    else if (raw.includes("L")) this.formattedSuffix = "L";
    else if (raw.includes("K")) this.formattedSuffix = "K";
    else if (raw.includes("M")) this.formattedSuffix = "M";
    else if (raw.includes("B")) this.formattedSuffix = "B";
    else this.formattedSuffix = "";
  }
 
  formatNumber(value: number) {
    let formatted = Math.floor(value).toString(); // Only integer
    this.formattedDisplayChars = formatted.split('');
  }

}
