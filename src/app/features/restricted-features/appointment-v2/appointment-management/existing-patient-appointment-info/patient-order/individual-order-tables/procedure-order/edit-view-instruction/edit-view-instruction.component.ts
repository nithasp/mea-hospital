import { Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { FormControl } from "@angular/forms";

@Component({
	selector: "app-edit-view-instruction",
	templateUrl: "./edit-view-instruction.component.html",
	styleUrls: ["./edit-view-instruction.component.scss"]
})
export class EditViewInstructionComponent implements OnInit {
	@Input() control: FormControl = new FormControl();

	@Output() popoverClosed = new EventEmitter<void>();

	public initialValue: string | null;
	public isEditMode: boolean = false;

	ngOnInit(): void {
		this.initialValue = this.control.value;

		if (this.control.value) this.isEditMode = false;
	}

	public closePopover() {
		this.popoverClosed.emit();
	}

	public cancelEdit() {
		this.control.setValue(this.initialValue);
		this.closePopover();
	}

	public resetControl() {
		this.control.reset();
	}
}
