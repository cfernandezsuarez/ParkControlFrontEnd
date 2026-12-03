import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RegistroTarifa } from './registro-tarifa';

describe('RegistroTarifa', () => {
  let component: RegistroTarifa;
  let fixture: ComponentFixture<RegistroTarifa>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RegistroTarifa],
    }).compileComponents();

    fixture = TestBed.createComponent(RegistroTarifa);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
