import { CommonModule } from "@angular/common";
import {
	AfterViewInit,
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
import { FormGroup, ReactiveFormsModule } from "@angular/forms";
import { GroupDateForm } from "@ui/controls/group-date/group-date.form";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputDateRangeComponent } from "@ui/controls/input-date-range/input-date-range.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { SelectComponent } from "@ui/controls/select/select.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { BaseControlComponent } from "@ui/shared-resources/components/base-control.component";
import { IGroupSelectDateItem } from "@ui/shared-resources/interfaces/IGroupSelectDateItem";
import { TextTitleComponent } from "@ui/text/text-title/text-title.component";
import { FiltersComboStateService } from "@shared/components/wrapper/filters-combo/filters-combo-state.service";

@Component({
	selector: "app-group-date",
	standalone: true,
	imports: [
		CommonModule,
		SelectComponent,
		ReactiveFormsModule,
		InputDateRangeComponent,
		InputDateComponent,
		TextTitleComponent,
		InputRadioComponent
	],
	templateUrl: "./group-date.component.html",
	styleUrls: ["./group-date.component.scss"]
})
export class GroupDateComponent extends BaseControlComponent implements OnChanges, OnInit, AfterViewInit {
	@ViewChild("dateTemplate") dateTemplate: TemplateRef<any>;
	@ViewChild("dateRangeTemplate") dateRangeTemplate: TemplateRef<any>;
	@ViewChild("radioComponent") radioComponent: InputRadioComponent;

	@Input() group = new FormGroup<GroupDateForm>(new GroupDateForm());
	@Input() items: Array<AutoCompleteOption<IGroupSelectDateItem>> = [];
	@Input() headerText: string | null = "";
	@Input() displayType: "radio" | "select" = "select";
	@Input() changeType: "change" | "submit" = "change";
	@Input() isReset: boolean;
	@Input() isClearSelected: any = false;
	@Input() isDateTemplateTopSpacing: boolean = false;
	@Input() showSelectionCount: boolean = false;
	@Input() setInitialValueAsDefault: boolean = false;
	@Input() formatDateLocally: boolean = false;
	@Input() dateControlCustomClass: string = "";
	@Output() valueChanged = new EventEmitter<any>();

	radioItems: Array<IRadio> = [];
	selectedItemData?: IGroupSelectDateItem;
	selectedTemplateRef: TemplateRef<any> | null;
	isSelected: boolean = false;

	get isSelectionView() {
		return this.displayType === "select";
	}
	constructor(private filtersComboStateService: FiltersComboStateService) {
		super();
	}

	ngOnInit() {
		if (!this.isSelectionView) {
			this.setRadioItems();
		}
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setDefaultItem();
		}, 100);
	}

	override ngOnChanges(changes: SimpleChanges) {
		super.ngOnChanges(changes);
		if (changes["isReset"] && !changes["isReset"].firstChange && this.items.length > 0) {
			this.group.patchValue({ selectedDate: null, selectedDateRange: null });
			this.selectedItemData = this.items[0].data;
			this.selectedTemplateRef = null;
			this.isSelected = false;
		}
		if (
			changes["items"] &&
			changes["items"].currentValue &&
			(changes["items"].currentValue as Array<AutoCompleteOption<any>>).length &&
			!this.group.controls.selectedItemId.value &&
			changes["flag"]
		) {
			this.group.controls.selectedItemId.patchValue(
				(changes["items"].currentValue as Array<AutoCompleteOption<any>>)[0].id
			);
			this.selectedItemData = this.items[0].data;
			this.selectedTemplateRef = null;
		}
		if (
			changes["isClearSelected"] &&
			!changes["isClearSelected"].firstChange &&
			this.items.length > 0 &&
			this.radioComponent
		) {
			this.radioComponent.selectedValue = null;
			this.group.controls.selectedItemId.patchValue(null);
			this.filtersComboStateService.resetValue$.next(false);
		}
	}

	handleSelectionChange(selectedItem: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		if (!Array.isArray(selectedItem)) {
			this.selectedItemData = selectedItem.data;
		}
		this.group.patchValue({ selectedDate: null, selectedDateRange: null });
	}

	private setRadioItems() {
		this.radioItems = this.items.map((item, index) => ({
			value: item?.id ?? index,
			label$: item.displayValue$,
			label: item.value as string,
			isInline: item?.data?.isInline
		}));
	}

	private setDefaultItem() {
		if (!this.group.controls.selectedItemId.value && this.items.length && this.setInitialValueAsDefault) {
			this.group.controls.selectedItemId.patchValue(this.items[0].id);
			this.selectedItemData = this.items[0].data;
			this.radioComponent.selectedValue = this.items[0].id;
		} else {
			this.radioSelectionChange(this.group.controls.selectedItemId.value, false);

      if(this.radioComponent?.selectedValue) {
        this.radioComponent.selectedValue = this.items.find(
          row => row.id === this.group.controls.selectedItemId.value
        )?.id;
      }
		}
	}

	radioSelectionChange(value: number | string | boolean | null, clearValue: boolean = true) {
		this.isSelected = true;
		this.selectedItemData = this.items.find(row => row.id === value)?.data;
		if (this.selectedItemData?.type) {
			this.selectedTemplateRef =
				this.selectedItemData.type === "date-range" ? this.dateRangeTemplate : this.dateTemplate;
		} else {
			this.selectedTemplateRef = null;
		}

		if (clearValue) this.group.patchValue({ selectedDate: null, selectedDateRange: null });
	}
}
