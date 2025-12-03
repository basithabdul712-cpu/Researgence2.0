import { Component, ElementRef, HostListener, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/shared/services/firebase/auth.service';
import { MenuService } from 'src/app/shared/services/menu.service';

@Component({
  selector: 'app-performance-analysis',
  templateUrl: './performance-analysis.component.html',
  styleUrls: ['../../../assets/given/newcss/style.css','./performance-analysis.component.scss',]
})
export class PerformanceAnalysisComponent implements OnInit {
 
stickyEnable:boolean=false;
models: any;
public userName:string;
public userDetail:any;
searchboxfilter: string;
isMenuOpen: boolean;
isScrolled = false;
public role:any;
public roleName:any;
Name:string;
filteredItems: { moduleName: string; totalCount: number; lineItem1Text: string; lineItem1Count: number; lineItem2Text: string; lineItem2Count: number }[] = [];
counterMap: { [moduleName: string]: number } = {};
private timers: { [moduleName: string]: number } = {};
groupedTestimonials = [];
@ViewChild('blueheader') blueheader!: ElementRef<HTMLElement>;
  user: any;
  constructor(private menuService:MenuService,private router:Router,private authService:AuthService) {

  }

  ngOnInit() {

        //for accessing menuopen 
        this.menuService.isMenuOpen$.subscribe(isOpen => {
          this.isMenuOpen = isOpen;
        });
          this.userName=this.authService.getProfileObs();
          this.user=this.authService.getUserDetail();
          this.Name=this.user['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'];
          localStorage.removeItem('ManagementUnivId');
        //For rolename getting
        this.authService.RoleSelection(this.user.UniversityId,this.user.UserId).subscribe(x=>{
          this.role=x;
          const data=this.role.filter(item=> item.roleId==this.userName);
          this.roleName=data[0].roleName;
          console.log(this.roleName)
       })
  
     }
        testimonials: any[] = [
          {
            id:1,
            module:'Faculty Compare - Metric View',
            icon:"/assets/given/img/icon_acs_deployment.png",
          },
          {
            id:2,
            module:'Faculty Compare - Timeline View',
            icon:"/assets/given/img/icon_support_exec_stats.png",
          },
          {
            id:3,
            module:'PRS - KRA Eligibility List',
            icon:"/assets/given/img/icon_support_exec_stats.png",
          },
          {
            id:4,
            module:'PRS - KRA Scoring',
            icon:"/assets/given/img/icon_support_exec_stats.png",
          }

        ]

      openmodele(name){
          if(name=="Faculty Compare - Metric View")
          {
            this.router.navigate(['/facultyProfiles/compare/fac'])

          }
          else if(name=="Faculty Compare - Timeline View"){
            this.router.navigate(['/clientadmin/PERFORMANCEANALYSIS/TIMELINE'])
          }
          else if(name=="PRS - KRA Eligibility List") {
            this.router.navigate(['/performance-analysis-dashboard/psr-Eligibility'])

          }
          else if(name=="PRS - KRA Scoring") {
            this.router.navigate(['/newrequest/ksa-Scoring'])

          }

      }

         

        @HostListener('window:scroll')
        onWindowScroll() {
                const scrollY = window.scrollY;
            
                if (this.blueheader) {
                  const element = this.blueheader.nativeElement;
                  
                  if (scrollY >= 10) {
                    element.classList.remove('bluebar_expand');
                    element.classList.add('bluebar_collapse');
                    this.stickyEnable=true;
                  } else {
                    element.classList.remove('bluebar_collapse');
                    element.classList.add('bluebar_expand');
                    this.stickyEnable=false
                  }
                }
        }

}
