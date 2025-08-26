import { of } from "rxjs";

import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, Component, OnInit } from "@angular/core";
import { FormBuilder, FormControl, FormGroup, Validators } from "@angular/forms";
import { MatCalendarCellCssClasses } from "@angular/material/datepicker";
import { TimeSlotComponent } from "@shared/components/wrapper/time-slot/time-slot.component";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { formatDate } from "@shared/functions/date.functions";
import { generateTimeSlots } from "@shared/functions/utility.functions";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { AvatarComponent } from "@ui/avatar/avatar.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { CascadeSelectComponent } from "@ui/controls/cascade-select/cascade-select.component";
import { GroupCheckboxComponent } from "@ui/controls/group-checkbox/group-checkbox.component";
import { GroupDateComponent } from "@ui/controls/group-date/group-date.component";
import { GroupSelectSearchComponent } from "@ui/controls/group-select-search/group-select-search.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputDateRangeComponent } from "@ui/controls/input-date-range/input-date-range.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputTelComponent } from "@ui/controls/input-tel/input-tel.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { InputTimeComponent } from "@ui/controls/input-time/input-time.component";
import { IMultiLevelCheckbox } from "@ui/controls/multilevel-checkbox/model/IMultiLevelCheckbox";
import {
	MultiLevelCheckboxForm,
	MultiLevelCheckboxFormArray
} from "@ui/controls/multilevel-checkbox/model/multi-level-checkbox.form";
import { MultilevelCheckboxComponent } from "@ui/controls/multilevel-checkbox/multilevel-checkbox.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { SelectComplaxComponent } from "@ui/controls/select-complax/select-complax.component";
import { IconComponent } from "@ui/icon/icon.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { IGroupSelectDateItem } from "@ui/shared-resources/interfaces/IGroupSelectDateItem";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
import { InputRangeComponent } from "../../../ui/controls/input-range/input-range.component";

@Component({
	selector: "app-form-controls-demo",
	standalone: true,
	templateUrl: "./form-controls-demo.component.html",
	styleUrls: ["./form-controls-demo.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [
    CommonModule,
    TextInfoComponent,
    InputTextComponent,
    InputTextareaComponent,
    GroupSelectSearchComponent,
    InputDateComponent,
    InputDateRangeComponent,
    InputTelComponent,
    InputRadioComponent,
    CardComponent,
    BlockInfoComponent,
    ButtonComponent,
    IconComponent,
    SelectComponent,
    GroupDateComponent,
    AvatarComponent,
    InputTimeComponent,
    CascadeSelectComponent,
    TextBadgeComponent,
    GroupCheckboxComponent,
    TimeSlotComponent,
    SelectComplaxComponent,
    MultilevelCheckboxComponent,
    InputRangeComponent
]
})
export class FormControlsDemoComponent implements OnInit {
	inputWithValue = new FormControl("Input Text");
	inputWithRequired = new FormControl("", [Validators.required]);
	textareaWithRequired = new FormControl("", [Validators.required]);
	inputDisabledWithValue = new FormControl("Input Text");
	inputDate = new FormControl("", [Validators.required]);
	inputDateWithValue = new FormControl("8/4/2023");
	inputDateRange = new FormControl("", [Validators.required]);
	inputTelWithCountryCode = new FormControl("", [Validators.required]);
	inputTelValueWithCountryCode = new FormControl("987654321", [Validators.required]);
	inputTime = new FormControl("", [Validators.required]);
	inputTimeWithValue = new FormControl("12:00 AM");

	mainRadioCheckBoxControl = new FormControl("", [Validators.required]);
	subRadioCheckBoxControl = new FormControl("", [Validators.required]);

  inputRangeControl = new FormControl();

	// Example for Single Selection
	singleOption: any[] = [
		{ value: "1", viewValue: "Option 1" },
		{ value: "2", viewValue: "Option 2" }
	];

	// Example for Category Selection
	childOption: any[] = [
		{
			parent: "Category 1",
			children: [
				{ value: "1-1", viewValue: "Option 1-1" },
				{ value: "1-2", viewValue: "Option 1-2" }
			]
		},
		{
			parent: "Category 2",
			children: [
				{ value: "2-1", viewValue: "Option 2-1" },
				{ value: "2-2", viewValue: "Option 2-2" }
			]
		}
	];

	onSelectionChange(selection: { parent: any; child: any | null }): void {
		console.log("Selected parent:", selection.parent);
		console.log("Selected child:", selection.child);
	}

	// just for example
	getInitials(data: string) {
		const strArr = data.split("");

		const arrLen = strArr.length;

		return arrLen > 1 ? strArr[0][0] + strArr[arrLen - 1][0] : strArr[0][0];
	}

	options: Array<AutoCompleteOption<any>> = [
		{
			id: 1,
			value: "Lorem ipsum dolor sit amet consectetur, adipisicing elit Eaque libero",
			data: null
		},
		{
			id: 2,
			value: "test 2",
			data: null
		},
		{
			id: 3,
			value: "test 3",
			data: null
		},
		{
			id: 4,
			value: "test 4",
			data: null
		},
		{
			id: 5,
			value: "test 5",
			data: null
		},
		{
			id: 6,
			value: "test 6",
			data: null
		},
		{
			id: 7,
			value: "test 7",
			data: null
		},
		{
			id: 8,
			value: "test 8",
			data: null
		}
	];

	subOptions: Array<AutoCompleteOption<{ status: string }>> = [
		{
			id: 1,
			value: "Lorem ipsum dolor sit amet consectetur, adipisicing elit Eaque libero",
			data: {
				status: "primary"
			}
		},
		{
			id: 2,
			value: "test 2",
			data: {
				status: "error"
			}
		}
	];

	selectDateOptions: Array<AutoCompleteOption<IGroupSelectDateItem>> = [
		{
			id: "dateOfBirth",
			value: "Date of Birth",
			data: {
				placeholder$: of("Select Date"),
				type: "date"
			}
		},
		{
			id: "dateRange",
			value: "Date Range",
			data: {
				dateRangePlaceholder: {
					startDate$: of("Start Date"),
					endDate$: of("End Date")
				},
				type: "date-range"
			}
		}
	];

	parentFilters: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};

	slotOptions = generateTimeSlots("09:00", "22:00");
	inputList: IMultiLevelCheckbox[] = [
		{
			id: 1,
			value: "One",
			children: [
				{
					id: 1,
					value: "One"
				},
				{
					id: 2,
					value: "Two"
				}
			]
		},
		{
			id: 2,
			value: "Two",
			children: [
				{
					id: 1,
					value: "One"
				},
				{
					id: 2,
					value: "Two"
				}
			]
		}
	];

	multiLevelCheckBoxFormGroup: FormGroup<MultiLevelCheckboxFormArray>;

	constructor(private fb: FormBuilder) {}

	ngOnInit(): void {
		this.multiLevelCheckBoxFormGroup = this.fb.group(new MultiLevelCheckboxFormArray());

		let newFG = this.fb.group(new MultiLevelCheckboxForm());

		newFG.patchValue({
			parent_id: 1,
			child_ids: [2]
		});
		this.multiLevelCheckBoxFormGroup.controls.selected_items.push(newFG);

		newFG = this.fb.group(new MultiLevelCheckboxForm());
		newFG.patchValue({
			parent_id: 2,
			child_ids: [1]
		});
		this.multiLevelCheckBoxFormGroup.controls.selected_items.push(newFG);
	}

	dateClass = (date: Date): MatCalendarCellCssClasses => {
		const curDate = Number(formatDate(date, "DD"));

		if (curDate % 5 == 0) {
			return "status-primary";
		} else if (curDate % 4 === 0) {
			return "status-error";
		} else if (curDate % 2 === 0) {
			return ["status-bg-danger", "status-indicator-danger"];
		} else if (curDate % 3 === 0) {
			return "status-text-success";
		} else if (curDate === 1) {
			return "status-info";
		}

		return "status-indicator-success";
	};

	parentApi(pageConfig: ICommonFiltersV2 | any): any {
		return of({
			total_pages: 1,
			total_elements: 3,
			content: [
				{
					id: 1,
					value: "Parent 1",
					data: {}
				},
				{
					id: 2,
					value: "Parent 2",
					data: {}
				},
				{
					id: 3,
					value: "Parent 3",
					data: {}
				}
			]
		});
	}

	childFilters: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};

	childApi(pageConfig: ICommonFiltersV2 | any): any {
		const childItems = [];

		for (let i = 1; i <= 15; i++) {
			childItems.push({
				id: i,
				parent_id: pageConfig.parent_id,
				value: `Child ${pageConfig.parent_id} - ${i}`,
				data: { someValue: "Loerem ispum " + i }
			});
		}

		return of({
			total_pages: 1,
			total_elements: childItems.length,
			content: childItems
		});
	}

	public multilevelCheckboxChanged(event: any) {
		console.log({ event });
	}
}
