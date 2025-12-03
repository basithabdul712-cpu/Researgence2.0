
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { PerformanceAnalysisComponent } from './performance-analysis.component';
import { PRSKRAEligibilityListComponent } from './prs-kra-eligibility-list/prs-kra-eligibility-list.component';


const routes: Routes = [
  {
    path: '',
    component: PerformanceAnalysisComponent,
    data: {
      title: "",
      breadcrumb: ""
    }
  },
  {
    path:'psr-Eligibility',
    component: PRSKRAEligibilityListComponent,
    data: {
      title: "psr Eligibility",
      breadcrumb: "psr Eligibility"
    }
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PerformanceAnalysisRoutingModule { }