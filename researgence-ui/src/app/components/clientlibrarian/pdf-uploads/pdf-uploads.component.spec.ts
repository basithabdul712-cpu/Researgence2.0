import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PDFUploadsComponent } from './pdf-uploads.component';

describe('PDFUploadsComponent', () => {
  let component: PDFUploadsComponent;
  let fixture: ComponentFixture<PDFUploadsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PDFUploadsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PDFUploadsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
