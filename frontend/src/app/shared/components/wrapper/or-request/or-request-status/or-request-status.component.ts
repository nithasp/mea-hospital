import { Component, Input } from "@angular/core";
import { CommonModule } from "@angular/common";
import { ChipComponent } from "@ui/chips/chip/chip.component";
import { ORRequestStatusEnum } from "@shared/enums/or-request.enum";
import { OR_STATUS_CHIP_COLOR } from "@shared/constants/or-request-status";

@Component({
	selector: "app-or-request-status",
	standalone: true,
	imports: [CommonModule, ChipComponent],
	templateUrl: "./or-request-status.component.html",
	styleUrls: ["./or-request-status.component.scss"]
})
export class OrRequestStatusComponent {
  @Input() or_request_status: string;
  @Input() cancel_request_note: string;

  public orStatusChipColor = OR_STATUS_CHIP_COLOR;
  public ReqStatusEnum = ORRequestStatusEnum;

  public get getStatusLowerCase(): string | null {
    return this.or_request_status ? this.or_request_status.toLocaleLowerCase() : null;
  }
}
