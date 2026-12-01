import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { IconComponent } from "@ui/icon/icon.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { CalendarModule } from "angular-calendar";
import { IndividualPlanChipComponent } from "./individual-plan-chip/individual-plan-chip.component";
import { groupBy, sumBy } from "lodash";
import { ScheduleAppointmentViewModal } from "@shared/models/view/schedule-appointment.view";

@Component({
  selector: "app-schedule-month-summary-template",
  templateUrl: "./schedule-month-summary-template.component.html",
  styleUrls: ["./schedule-month-summary-template.component.scss"],
  standalone: true,
  imports: [
    CommonModule,
    TranslocoModule,
    CalendarModule,
    PopoverModule,
    IndividualPlanChipComponent,
    IconComponent,
  ],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "scheduleMaster" }]
})
export class ScheduleMonthSummaryTemplateComponent implements OnChanges, OnInit {
  @Input() scheduleData: any;
  @Input() locale: string;

  @Output() aptCountClicked = new EventEmitter<ScheduleAppointmentViewModal[]>();

  public schedules: any;
  public totalCount: number = 0;
  public confirmedCount: number = 0;
  public cancelledCount: number = 0;
  public scheduleEventData: any;

  ngOnChanges(changes: SimpleChanges): void {
    if(changes["scheduleData"]) {
			this.schedules = this.scheduleData.events.filter((item: any) => !item.allDay);

      this.totalCount = sumBy(this.schedules, (item: any) => item.meta.total ?? 0);
      this.confirmedCount = sumBy(this.schedules, (item: any) => item.meta.confirmed ?? 0);
      this.cancelledCount = sumBy(this.schedules, (item: any) => item.meta.cancelled ?? 0);
    }
  }

  ngOnInit(): void {
    const groupedData = this.schedules.reduce((acc:any, curr:any) => {
      const key = curr.meta.schedule_name;
      if (!acc[key]) {
        acc[key] = {
          schedule_name: key,
          total: 0,
          department_name: curr.meta.department_name,
          time_slots: []
        };
      }
      acc[key].time_slots.push({
        start_time: curr.meta.start_time,
        end_time: curr.meta.end_time
      });
      acc[key].total += curr.meta.total;
      return acc;
    }, {});

    this.scheduleEventData = Object.values(groupedData);
  }

  public openAptList(event: Event) {
    event.stopPropagation();
    this.aptCountClicked.emit(
      this.schedules.map((row: any) => row.meta)
    );
  }
}
