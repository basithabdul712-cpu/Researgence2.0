import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PRSKRAScoringComponent } from './prs-kra-scoring.component';

describe('PRSKRAScoringComponent', () => {
  let component: PRSKRAScoringComponent;
  let fixture: ComponentFixture<PRSKRAScoringComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PRSKRAScoringComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PRSKRAScoringComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});



