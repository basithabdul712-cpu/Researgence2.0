
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { ClientlibrarianComponent } from './clientlibrarian.component';
import { PDFUploadsComponent } from './pdf-uploads/pdf-uploads.component';


const routes: Routes = [
  {
    path: '',
    component: ClientlibrarianComponent,
    data: {
      title: "",
      breadcrumb: ""
    }
  },
  {
    path: 'LIBRARIAN/PDFUPLOAD',component: PDFUploadsComponent,
    data: {
      title: "PDF Uploads",
      breadcrumb: "PDF Uploads"
    }
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ClientlibrarianRoutingModule { }