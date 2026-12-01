import { CommonModule } from "@angular/common";
import { AfterViewInit, Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { FormControl } from "@angular/forms";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";

import { BaseComponent } from "@shared/components/base/base.component";
import { IBtnDateFilterConfig } from "@shared/models/interfaces/computed/IFilter";
import { ButtonComponent } from "@ui/button/button.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { IconComponent } from "@ui/icon/icon.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { of } from "rxjs";

@Component({
	standalone: true,
	selector: "app-btn-date-filter",
	templateUrl: "./btn-date-filter.component.html",
	styleUrls: ["./btn-date-filter.component.scss"],
	imports: [
		InputTextComponent,
		PopoverModule,
		ButtonComponent,
		CommonModule,
		IconComponent,
		TranslocoModule,
		InputDateComponent
	],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class BtnDateFilterComponent extends BaseComponent implements OnInit, AfterViewInit {
	@Output() filterChanges: EventEmitter<string | null> = new EventEmitter<string | null>();
	@Input() set filterConfig(value: IBtnDateFilterConfig) {
		if (!!value) {
			this._filter = value;
		}
	}

	@Input() set resetFilter(_val: { value: boolean }) {
		if (_val?.value) {
			this.dateControl.setValue("");
		}
	}

	public _filter: IBtnDateFilterConfig = {
		buttonText$: of(),
		label$: of()
	};

	public isFilterOpen: boolean = false;
	public dateControl = new FormControl("");

	constructor() {
		super();
	}

	ngOnInit() {}

	ngAfterViewInit() {}

	public clearFilter() {
		this.toggleFilter();
		this.dateControl.setValue("");
		this.filterChanges.emit(this.dateControl.value);
	}

	public toggleFilter() {
		this.isFilterOpen = !this.isFilterOpen;
	}

	public applyFilter() {
		this.toggleFilter();
		this.filterChanges.emit(this.dateControl.value);
	}
}
