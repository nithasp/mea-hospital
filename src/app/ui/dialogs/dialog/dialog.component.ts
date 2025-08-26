import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, Output, TemplateRef } from "@angular/core";
import { MatDialogModule } from "@angular/material/dialog";
import { TranslocoService } from "@jsverse/transloco";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { BaseUiComponent } from "@ui/shared-resources/components/base-ui.component";
import { Status } from "@ui/shared-resources/computed-types/status.type";

@Component({
	selector: "app-dialog",
	standalone: true,
	host: { class: "app-dialog" },
	imports: [CommonModule, MatDialogModule, ButtonComponent, IconComponent],
	templateUrl: "./dialog.component.html",
	styleUrls: ["./dialog.component.scss"]
})
export class DialogComponent extends BaseUiComponent {
	@Input() status: Status = "info";
	@Input() icon: string = "placeholder";
	@Input() title: string = "";
	@Input() descriptionClass: string = "";
	@Input() isTitleCenter: boolean = false;
	@Input() isHeaderBottomSpace: boolean = true;
	@Input() isDialogFooter: boolean = true;
	@Input() isDialogHeader: boolean = true;
	@Input() isDescriptionCenter: boolean = false;
	@Input() description: string = "";
	@Input() isClose: boolean = true;
  @Input() closeButtonIcon: string = 'cancel';
	@Input() isTitleWithIcon: boolean = false;
	@Input() isContentScrollGrid: boolean = false;
	@Input() templateContent: TemplateRef<any>;
	@Input() templateSubHeader: TemplateRef<any>;
	@Input() templateHeader: TemplateRef<any>;
	@Input() templateAction: TemplateRef<any>;
	@Input() templateFooter: TemplateRef<any>;
	@Input() isTitleAction: boolean = false;
	@Input() titleActionHeaderClass: string = "";
	@Input() dialogContentClass: string = "";
  @Input() showTitleIcon: boolean = true;
	@Output() closeDialogEmitter = new EventEmitter<boolean>();
	@Output() printEmitter = new EventEmitter<boolean>();

	constructor(private translocoService: TranslocoService) {
		super();
	}

	onClose() {
		this.closeDialogEmitter.emit(true); // to close camera in scan QR
	}

	onPrint() {
		this.printEmitter.emit(true);
	}
}
