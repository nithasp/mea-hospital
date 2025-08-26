/* eslint-disable @angular-eslint/no-empty-lifecycle-method */
/* eslint-disable prettier/prettier */
import { Component, EventEmitter, Input, Output } from "@angular/core";

@Component({
	selector: "app-btns-primary-defualt",
	templateUrl: "./btns-primary-defualt.component.html",
	styleUrls: ["./btns-primary-defualt.component.scss"]
})
export class BtnsPrimaryDefualtComponent {
	@Input() label!: string;
	@Input() btnClass!: string;
	@Input() disabled?: boolean;
	@Input() iconPath?: string;
	@Input() iconClass?: string;
	@Input() isLoading: boolean = false;

	@Output() clicked: EventEmitter<void> = new EventEmitter<void>();

	handleClick() {
		this.clicked.emit();
	}
}
