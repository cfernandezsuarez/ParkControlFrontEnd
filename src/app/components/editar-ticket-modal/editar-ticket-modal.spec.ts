import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EditarTicketModal } from './editar-ticket-modal';

describe('EditarTicketModal', () => {
  let component: EditarTicketModal;
  let fixture: ComponentFixture<EditarTicketModal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditarTicketModal],
    }).compileComponents();

    fixture = TestBed.createComponent(EditarTicketModal);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
