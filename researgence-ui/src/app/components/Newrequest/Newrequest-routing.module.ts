import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { NewrequestComponent } from './Newrequest/newrequest.component';
import { PRSKRAScoringComponent } from './Newrequest/prs-kra-scoring/prs-kra-scoring.component';



const routes: Routes = [
  {
    path: '',
    component: NewrequestComponent,
    data: {
      title: "",
      breadcrumb: ""
    }
  },
  {
      path:'ksa-Scoring',
      component: PRSKRAScoringComponent,
      data: {
        title: "ksa Scoring",
        breadcrumb: "ksa Scoring"
      }
    }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class NewrequestRoutingModule  { }
