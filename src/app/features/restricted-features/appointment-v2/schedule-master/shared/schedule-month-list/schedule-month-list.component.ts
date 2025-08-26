import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { IndividualPlanDayComponent } from "./individual-plan-day/individual-plan-day.component";
import { groupBy } from "lodash";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { ScheduleAppointmentViewModal } from "@shared/models/view/schedule-appointment.view";

@Component({
  selector: "app-schedule-month-list",
  templateUrl: "./schedule-month-list.component.html",
  styleUrls: ["./schedule-month-list.component.scss"],
  standalone: true,
  imports: [
    CommonModule,
    TranslocoModule,
    IndividualPlanDayComponent,
    BlockEmptyComponent
  ],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "scheduleMaster" }]
})
export class ScheduleMonthListComponent implements OnChanges {
  @Input() scheduleData: any;
  @Input() locale: string;
  @Output() aptCountClicked = new EventEmitter<ScheduleAppointmentViewModal[]>();

  public dayWiseData: any;

  ngOnChanges(changes: SimpleChanges): void {
    if(changes["scheduleData"]) {
			const eventsData = this.scheduleData.filter((item: any) => !item.allDay)
      this.dayWiseData = groupBy(eventsData, (item: any) => item.meta.service_date)
    }
  }
}
