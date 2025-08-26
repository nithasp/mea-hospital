import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, Component, EventEmitter, Inject, Input, Output, TemplateRef } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogModule } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { BaseUiComponent } from "@ui/shared-resources/components/base-ui.component";

import { ModalData } from "../modal.type";

@Component({
	selector: "app-modal",
	standalone: true,
	imports: [CommonModule, MatDialogModule, IconComponent, ButtonComponent, TranslocoModule],
	templateUrl: "./modal.component.html",
	styleUrls: ["./modal.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush,
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "ui" }]
})
export class ModalComponent extends BaseUiComponent {
	@Input() title: string;
	@Input() titleSubHeader: string | undefined;
	@Input() templateFooter: TemplateRef<any>;
	@Input() templateHeader: TemplateRef<any>;
	@Input() labelCancel: string;
	@Input() labelSubmit: string;
	@Input() submitIcon = "check";
	@Input() isDefaultActionVisible: boolean = true;
	@Input() isDefaultHeaderVisible: boolean = true;
	@Input() isPrefixIcon: boolean = false;
	@Input() isClose: boolean = true;
	@Input() showPrint: boolean = false;
	@Input() isContentPaddingNone: boolean = false;
	@Input() isContentScrollable: boolean = false;

	@Output() canceled = new EventEmitter<MouseEvent>();
	@Output() submitted = new EventEmitter<MouseEvent>();
	@Output() printImage = new EventEmitter<boolean>();

	constructor(@Inject(MAT_DIALOG_DATA) public data: ModalData, private utilityService: UtilityService) {
		super();
	}

	cancelHandler(event: MouseEvent) {
		this.canceled.emit(event);
	}

	submitHandler(event: MouseEvent) {
		this.utilityService.scrollToError();
		this.submitted.emit(event);
	}

	onClickPrint() {
		this.printImage.emit(true);
	}
}
