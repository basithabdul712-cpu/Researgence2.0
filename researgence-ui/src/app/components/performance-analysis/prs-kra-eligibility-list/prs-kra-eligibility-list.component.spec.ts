import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PRSKRAEligibilityListComponent } from './prs-kra-eligibility-list.component';

describe('PRSKRAEligibilityListComponent', () => {
  let component: PRSKRAEligibilityListComponent;
  let fixture: ComponentFixture<PRSKRAEligibilityListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PRSKRAEligibilityListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PRSKRAEligibilityListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});




