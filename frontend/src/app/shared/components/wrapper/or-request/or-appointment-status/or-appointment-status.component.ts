import { Component, Input } from "@angular/core";
import { CommonModule } from "@angular/common";
import { ChipComponent } from "@ui/chips/chip/chip.component";
import { APT_STATUS_CHIP_COLOR } from "@shared/constants/or-request-status";
import { ORRequestStatusEnum } from "@shared/enums/or-request.enum";

@Component({
	selector: "app-or-appointment-status",
	standalone: true,
	imports: [CommonModule, ChipComponent],
	templateUrl: "./or-appointment-status.component.html",
	styleUrls: ["./or-appointment-status.component.scss"]
})
export class OrAppointmentStatusComponent {
	@Input() or_apt_status: string;
	@Input() cancel_request_note: string;

	public aptStatusChipColor = APT_STATUS_CHIP_COLOR;
	public ReqStatusEnum = ORRequestStatusEnum;
}
