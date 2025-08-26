import { Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { CommonModule } from "@angular/common";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { FormControl, Validators } from "@angular/forms";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { PopoverModule } from "@ui/popover/popover.module";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { TEXT_AREA_MAX_CHARS } from "@shared/constants/utility";
import { MatSlideToggleChange } from "@angular/material/slide-toggle";
import { getCurrentLocalDateTime } from "@shared/functions/date.functions";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";

@Component({
	selector: "app-active-status-toggle-control",
	standalone: true,
	imports: [
		CommonModule,
		CardInnerComponent,
		InputSlideToggleComponent,
		InputDateComponent,
		IsEmptyPipe,
		PopoverModule,
		InputTextareaComponent,
		ButtonComponent,
		IconComponent,
		TranslocoModule
	],
	templateUrl: "./active-status-toggle-control.component.html",
	styleUrls: ["./active-status-toggle-control.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class ActiveStatusToggleControlComponent implements OnInit {
	@Input({ required: true }) isActiveControl: FormControl;
	@Input({ required: true }) dateControl: FormControl;
	@Input() noteControl: FormControl = new FormControl();
	@Input() showInactiveNote: boolean = false;
	@Input() isFullHeight: boolean = false;

	@Output() triggerValidity = new EventEmitter<void>();

	public descMaxChar = TEXT_AREA_MAX_CHARS;
	public isOrderNotificationPopover: boolean = false;
	public isActiveStatusPopover: boolean = false;
	public isActiveStatusInactive: boolean;
	public startDate: string = getCurrentLocalDateTime();

	ngOnInit(): void {
		this.startDate = this.dateControl.value ?? getCurrentLocalDateTime();
	}

	public showActiveStatus(data: MatSlideToggleChange) {
		if (this.showInactiveNote) this.isActiveStatusPopover = !data.checked;

		if (!data.checked) {
			this.noteControl.setValidators([Validators.required]);
			this.noteControl.reset();
			this.dateControl.clearValidators();
			this.dateControl.reset();
			this.dateControl.setValue(this.startDate);
		} else {
			this.isActiveStatusInactive = false;
			this.noteControl.clearValidators();
			this.noteControl.reset();
			this.dateControl.setValidators([Validators.required]);
			this.dateControl.reset();
		}
		this.triggerValidity.emit();
	}

	public popOverClosed() {
		this.isActiveStatusPopover = false;
    if(this.isActiveControl.value){
		if (!this.noteControl.value) {
			this.isActiveStatusInactive = false;
			this.isActiveControl.setValue(true);
			this.dateControl.setValue(this.startDate);
		} else {
			this.isActiveStatusInactive = true;
			this.isActiveControl.setValue(false);
		}
  }
	}

	public onSaveActiveStatus() {
		this.isActiveStatusInactive = true;
		this.dateControl.clearValidators();
		this.dateControl.reset();
		this.dateControl.setValue(this.startDate);
		this.triggerValidity.emit();
		this.popOverClosed();
	}
}
