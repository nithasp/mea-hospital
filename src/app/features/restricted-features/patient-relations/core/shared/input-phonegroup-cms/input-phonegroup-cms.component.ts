/* eslint-disable @angular-eslint/no-empty-lifecycle-method */
/* eslint-disable prettier/prettier */

import { Component, EventEmitter, Input, Output } from "@angular/core";

@Component({
	selector: "app-input-phonegroup-cms",
	templateUrl: "./input-phonegroup-cms.component.html",
	styleUrls: ["./input-phonegroup-cms.component.scss"]
})
export class InputPhonegroupCmsComponent {
	@Input() phoneno!: string;
	@Output() phonenoChange = new EventEmitter<string>();

	@Input() phoneext!: string;
	@Output() phoneextChange = new EventEmitter<string>();

	@Input() label_phone!: string;
	@Input() label_ext!: string;

	onPhonenoChange(value: string) {
		this.phoneno = value;
		this.phonenoChange.emit(this.phoneno);
	}

	onPhoneextChange(value: string) {
		this.phoneext = value;
		this.phoneextChange.emit(this.phoneext);
	}
}
