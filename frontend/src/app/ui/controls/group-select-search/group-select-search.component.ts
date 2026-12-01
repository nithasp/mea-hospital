import { Observable } from "rxjs";

import { CommonModule } from "@angular/common";
import {
	Component,
	EventEmitter,
	Input,
	OnChanges,
	OnInit,
	Output,
	SimpleChanges,
	TemplateRef,
	ViewChild
} from "@angular/core";
import { FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import {
	GroupSelectSearchForm,
	GroupSelectSearchFormModel
} from "@ui/controls/group-select-search/group-select-search.form";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { IconComponent } from "@ui/icon/icon.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { BaseControlComponent } from "@ui/shared-resources/components/base-control.component";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { MatInputModule } from "@angular/material/input";

@Component({
	selector: "app-group-select-search",
	standalone: true,
	imports: [CommonModule, ReactiveFormsModule, SelectComponent, InputTextComponent, IconComponent, TranslocoModule, MatInputModule],
	templateUrl: "./group-select-search.component.html",
	styleUrls: ["./group-select-search.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "ui" }]
})
export class GroupSelectSearchComponent extends BaseControlComponent implements OnChanges, OnInit {
	@Input() apiCall!: (pageConfig: ICommonFilters, search: string) => Observable<Array<AutoCompleteOption<any>>>;
	@Input() apiCallV2!: (pageConfig: ICommonFiltersV2 | any) => Observable<Array<AutoCompleteOption<any>>>;
	@Input() isV2Apis: boolean = false;
	@Input() optionTemplateRef!: TemplateRef<any>;
	@Input() optionParentTemplateRef!: TemplateRef<any>;
	@Input() group = new FormGroup<GroupSelectSearchForm>(new GroupSelectSearchForm());
	@Input() type: "text" | "number" | "select" = "text";
	@Input() items: Array<AutoCompleteOption<any>> = [];
	@Input() options: Array<AutoCompleteOption<any>> = [];
	@Input() isReset: boolean;
	@Input() isEdit: boolean;
	@Input() isAsyncData = true;
	@Input() isPaginatedData = true;
	@Input() isSearchable = true;
	@Input() isClearable = true;
	@Input() isDropdownPanel = false;
	@Input() isDependent = false;
	@Input() isResetAutocomplete: boolean;
	@Input() showMultiLabelName = false;
	@Input() isMultiple = false;
	@Input() showCheckbox = false;
	@Input() changeType: "change" | "submit" = "change";
	@Input() dropdownSide: "right" | "left" = "left";
	@Input() showSearchIcon = true;
	@Input() inputTextPlaceholder = "";
  @Input() excludeSelectedItems = false;
  @Input() excludeItems: Array<any> = [];
  @Input() inputTextClassField : string = "";
	@Output() valueChanged = new EventEmitter<any>();
	@Output() optionChange = new EventEmitter<GroupSelectSearchFormModel>();
	@Output() selectionChanged = new EventEmitter<Array<AutoCompleteOption<any>> | AutoCompleteOption<any>>();
	@Input() regexPattern: RegExp | null;

	@ViewChild("secondSelect") secondSelect: SelectComponent;
	public isInputTextDisabled: boolean = false;

	get listenValueChange() {
		return this.changeType === "change";
	}

	ngOnInit() {
		this.setDefaultItem();
	}

	override ngOnChanges(changes: SimpleChanges) {
		super.ngOnChanges(changes);

		if(changes["regexPattern"]) {
			if(changes["regexPattern"].currentValue){
				this.group.controls.searchText.setValidators([Validators.pattern(changes["regexPattern"].currentValue)]);
			} else {
				this.group.controls.searchText.clearValidators();
			}
			this.group.controls.searchText.updateValueAndValidity();
			this.group.controls.searchText.markAsTouched();
		}

		if (changes["items"]) {
			this.items = changes["items"].currentValue;
		}

		if (changes["isReset"] && !changes["isReset"].firstChange && this.items.length > 0) {
			if (this.isMultiple) {
				this.group.controls.selectedItemIds.patchValue(this.items.map(item => item.id));
			} else {
				this.group.controls.selectedItemId.patchValue(this.items[0].id);
			}
		}
		if (
			changes["items"]?.currentValue?.length &&
			!this.isMultiple &&
			!this.group.controls.selectedItemId.value &&
			changes["flag"]
		) {
			this.group.controls.selectedItemId.patchValue(
				(changes["items"].currentValue as Array<AutoCompleteOption<any>>)[0].id
			);
		}

		if (
			changes["items"]?.currentValue?.length &&
			this.isMultiple &&
			(!this.group.controls.selectedItemIds.value || !this.group.controls.selectedItemIds.value?.length) &&
			changes["flag"]
		) {
			this.group.controls.selectedItemIds.patchValue(
				(changes["items"].currentValue as Array<AutoCompleteOption<any>>).map(item => item.id)
			);
		}
	}

  clearSelectionHandler() {
    if (this.secondSelect) {
      this.secondSelect.clearSelectionHandler();
    }
  }

	handleValueChange() {
		if (this.listenValueChange && !this.group.controls.searchText.disabled && !this.group.controls.searchText.invalid) {
      if(!!this.apiCall) {
        this.secondSelect.pageConfig.page = 1;
        this.secondSelect?.loadDataFromServer();
      }

      if(this.isV2Apis) {
        this.secondSelect.apiV2PageConfig.page_no = 1;
        this.secondSelect?.loadDataFromServerV2();
      }

			this.valueChanged.emit();
			this.optionChange.emit(this.group.value as GroupSelectSearchFormModel);
			if (this.isMultiple && !this.group.controls.selectedItemIds.value?.length) {
				this.group.controls.searchText.disable();
			}
		}
	}

	handleSelectionChange(val: any) {
		if (this.group.controls.searchText.disabled && this.group.controls.selectedItemIds.value?.length) {
			this.group.controls.searchText.enable();
		}
		if (this.isMultiple) {
			if (!this.group.controls.selectedItemIds.value?.length && this.group.controls.searchText.value) {
				this.group.controls.searchText.patchValue(null);
			} else if (this.group.controls.searchText.value && this.group.controls.selectedItemIds.value?.length) {
				this.handleValueChange();
			}
		} else {
			if (this.group.controls.searchText.value || this.control.value) {
				this.handleValueChange();
			}
		}
		if (this.type == "select") {
			this.handleValueChange();
		}
		this.isInputTextDisabled = val.length == 0 ? true : false;
	}

	private setDefaultItem() {
		if (!this.isMultiple) {
			if (!this.group.controls.selectedItemId.value && this.items?.length) {
				this.group.controls.selectedItemId.patchValue(this.items[0].id);
			}
		} else {
			if (!this.group.controls.selectedItemIds.value?.length && this.items?.length) {
				this.group.controls.selectedItemIds.patchValue(this.items.map(item => item.id));
			}
		}
	}

	onSelectionChange(val: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		this.selectionChanged.emit(val);
	}
}
