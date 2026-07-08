import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IncentivesFinancialAssistanceComponent } from './incentives-financial-assistance.component';

describe('IncentivesFinancialAssistanceComponent', () => {
  let component: IncentivesFinancialAssistanceComponent;
  let fixture: ComponentFixture<IncentivesFinancialAssistanceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ IncentivesFinancialAssistanceComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(IncentivesFinancialAssistanceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
