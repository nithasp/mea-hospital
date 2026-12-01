/* eslint-disable @angular-eslint/no-empty-lifecycle-method */
import { of } from "rxjs";

import { CommonModule } from "@angular/common";
import { AfterViewInit, Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { avatarInitials } from "@shared/functions/utility.functions";
import { IBtnCheckboxFilterConfig } from "@shared/models/interfaces/computed/IFilter";
import { AvatarComponent } from "@ui/avatar/avatar.component";
import { ButtonComponent } from "@ui/button/button.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { IconComponent } from "@ui/icon/icon.component";
import { PopoverModule } from "@ui/popover/popover.module";

@Component({
	standalone: true,
	selector: "app-btn-checbox-filter",
	templateUrl: "./btn-checkbox-filter.component.html",
	styleUrls: ["./btn-checkbox-filter.component.scss"],
	imports: [
		InputTextComponent,
		AvatarComponent,
		PopoverModule,
		InputCheckboxComponent,
		ChipSetComponent,
		ButtonComponent,
		CommonModule,
		IconComponent,
		TranslocoModule
	],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class BtnCheckboxFilterComponent extends BaseComponent implements OnInit, AfterViewInit {
	@Output() filterChanges: EventEmitter<Array<any>> = new EventEmitter<Array<any>>();
	@Input() set filterConfig(value: IBtnCheckboxFilterConfig) {
		if (!!value) {
			this._filter = value;
		}
	}

	@Input() set resetFilter(_val: { value: boolean }) {
		if (_val?.value) {
			this.selectedValues = [];
		}
	}

  @Input() showSearch:boolean = true

	public _filter: IBtnCheckboxFilterConfig = {
		buttonText$: of(),
		items: [],
		label$: of()
	};

	public isFilterOpen: boolean = false;
	public selectedValues: number[] = [];

	constructor() {
		super();
	}

	ngOnInit() {}

	ngAfterViewInit() {}

	public clearFilter() {
		this.toggleFilter();
		this.selectedValues = [];
		this.filterChanges.emit(this.selectedValues);
	}

	public toggleFilter() {
		this.isFilterOpen = !this.isFilterOpen;
	}

	public applyFilter() {
		this.toggleFilter();
		this.filterChanges.emit(this.selectedValues);
	}

	public onValueChecked(type: any, i: number): void {
		if (!!type) {
			const isExiting = this.selectedValues.find(ele => ele === this._filter.items[i].id);
			if (!isExiting) {
				this.selectedValues.push(this._filter.items[i].id);
			}
		} else {
			const index = this.selectedValues.findIndex(ele => ele === this._filter.items[i].id);
			this.selectedValues.splice(index, 1);
		}
	}

	public getInitials(data: any) {
		if (data) {
			return avatarInitials(data?.toString());
		}
		return null;
	}

	public isSelectedFilter(id: number) {
		return this.selectedValues.includes(id);
	}
}
