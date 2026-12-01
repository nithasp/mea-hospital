import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IndividualPlanItemComponent } from '../individual-plan-item/individual-plan-item.component';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { BlockInfoComponent } from '@ui/blocks/block-info/block-info.component';
import { FormatDateTimePipe } from '@shared/pipes/format-date-time.pipe';
import { ScheduleAppointmentViewModal } from '@shared/models/view/schedule-appointment.view';

@Component({
  selector: 'app-individual-plan-day',
  standalone: true,
  imports: [
    CommonModule,
    TranslocoModule,
    IndividualPlanItemComponent,
    BlockInfoComponent,
    FormatDateTimePipe
  ],
  templateUrl: './individual-plan-day.component.html',
  styleUrls: ['./individual-plan-day.component.scss'],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "scheduleMaster" }]
})
export class IndividualPlanDayComponent {
  @Input() date: string;
  @Input() eventData: any;

  @Output() aptCountClicked = new EventEmitter<ScheduleAppointmentViewModal[]>();
}
