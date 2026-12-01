import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, Output } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { OpdVisitStatusEnum } from "@shared/enums/appointment-status.enum";
import { OpdStaffType } from "@shared/enums/opd-staff.type";
import { OpdVisitQueueStatusEnum } from "@shared/enums/opd-visit-type.enum";
import { OpdAppointmentViewModel } from "@shared/models/view/appointment.view";
import { OPDVisitQueueViewModel } from "@shared/models/view/opd-visit-queue.view";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";

@Component({
	selector: "queue-action-button",
	standalone: true,
	imports: [CommonModule, TranslocoModule, ButtonComponent, IconComponent, TextBadgeComponent],
	templateUrl: "./queue-action-button.component.html",
	styleUrl: "./queue-action-button.component.scss",
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class QueueActionButtonComponent {
	@Output() queueAction: EventEmitter<{ type: "call" | "hold" | "resume" }> = new EventEmitter<{
		type: "call" | "hold" | "resume";
	}>();

	@Input() rowListData: OpdAppointmentViewModel = {} as any;
	@Input() opdStaffType: string;

	public queueStatusEnum = OpdVisitQueueStatusEnum;
	public opdVisitStatusEnum = OpdVisitStatusEnum;
	public opdStaffTypeEnum = OpdStaffType;

	public get visitQueueData() {
		return this.rowListData?.visit_queue ?? new OPDVisitQueueViewModel();
	}

	constructor() {}

	public clickActions(type: "call" | "hold" | "resume") {
		this.queueAction.emit({ type });
	}
}
