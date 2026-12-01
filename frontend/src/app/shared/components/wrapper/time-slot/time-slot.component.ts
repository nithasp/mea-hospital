import { Component, Input, OnChanges, SimpleChanges } from "@angular/core";
import { CommonModule } from "@angular/common";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { IconComponent } from "@ui/icon/icon.component";

@Component({
	selector: "app-time-slot",
	standalone: true,
	imports: [CommonModule, TranslocoModule, IconComponent],
	templateUrl: "./time-slot.component.html",
	styleUrls: ["./time-slot.component.scss"],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class TimeSlotComponent implements OnChanges {
  @Input() slotLabel: string;
  @Input() startTime: string;
  @Input() endTime: string;
  @Input() isBreak: true;
  @Input() statusClass: string;
  @Input() availableSlot: number;
  @Input() filledSlot: number = 30;

  ngOnChanges(changes: SimpleChanges): void {
    if(changes["startTime"] || changes["endTime"]) {
      this.slotLabel = changes["startTime"].currentValue ?? "00:00" + " - " + changes["endTime"].currentValue ?? "00:00";
    }
  }
}
