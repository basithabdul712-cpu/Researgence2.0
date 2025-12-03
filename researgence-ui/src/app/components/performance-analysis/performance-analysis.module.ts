
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from 'src/app/shared/shared.module';
import { AuthService } from 'src/app/shared/services/firebase/auth.service';
import { FormsModule } from '@angular/forms';
import { CarouselModule } from 'ngx-owl-carousel-o';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { ChartistModule } from 'ng-chartist';
import { NgChartsModule } from 'ng2-charts';
import { CountToModule } from 'angular-count-to';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { Ng2GoogleChartsModule } from 'ng2-google-charts';
import { PerformanceAnalysisComponent } from './performance-analysis.component';
import { PerformanceAnalysisRoutingModule } from './performance-analysis-routing.module';
import { PRSKRAEligibilityListComponent } from './prs-kra-eligibility-list/prs-kra-eligibility-list.component';
import { AgGridComponent } from '../faculties/faculty-compare/ag-grid/ag-grid.component';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';

@NgModule({
  declarations: [PerformanceAnalysisComponent,PRSKRAEligibilityListComponent],
  imports: [
    PerformanceAnalysisRoutingModule,
    CommonModule,
    FormsModule,
    CarouselModule,
    NgbModule,
    ChartistModule,
    NgChartsModule,
    CountToModule,
    NgxChartsModule,
    Ng2GoogleChartsModule,
    SharedModule,
    AgGridComponent,
    BsDatepickerModule.forRoot(),
  ],
  providers:[AuthService],

})
export class PerformanceAnalysisModule { }
