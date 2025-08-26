import { Directive, EventEmitter, HostBinding, HostListener, Input, Output, TemplateRef } from "@angular/core";

@Directive({
	selector: "[appGridExpansionToggle]"
})
export class TableExpansionToggleDirective {
	@Output() openedChange = new EventEmitter<boolean>();
	@Output() toggleChange = new EventEmitter<TableExpansionToggleDirective>();
	private _row: any;
	private _tplRef!: TemplateRef<any>;

	private _opened = false;

	@Input()
	get opened() {
		return this._opened;
	}

	set opened(newValue: boolean) {
		this._opened = newValue;
		this.openedChange.emit(newValue);
	}

	@HostBinding("class.expanded")
	get expanded(): boolean {
		return this._opened;
	}

	@Input()
	set expandableRow(value: any) {
		if (value !== this._row) {
			this._row = value;
		}
	}

	@Input()
	set template(value: TemplateRef<any>) {
		if (value !== this._tplRef) {
			this._tplRef = value;
		}
	}

	@HostListener("click", ["$event"])
	onClick(event: MouseEvent): void {
		event.preventDefault();
		event.stopPropagation();
		this.toggle();
	}

	toggle(): void {
		this.opened = !this.opened;
		this.toggleChange.emit(this);
	}
}
