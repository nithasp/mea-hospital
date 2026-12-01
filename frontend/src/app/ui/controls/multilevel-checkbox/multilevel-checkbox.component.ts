import { CommonModule } from "@angular/common";
import {
	Component,
	EventEmitter,
	Input,
	OnChanges,
	OnInit,
	Output,
	SimpleChanges,
	TemplateRef
} from "@angular/core";
import { FormArray, FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { ScrollDirective } from "@shared/directives/scroll.directive";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { ChipComponent } from "@ui/chips/chip/chip.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { BaseControlComponent } from "@ui/shared-resources/components/base-control.component";
import { debounceTime, distinctUntilChanged, takeUntil } from "rxjs";
import { InputCheckboxComponent } from "../input-checkbox/input-checkbox.component";
import { AccordionModule } from "@ui/accordion/accordion.module";
import { ButtonComponent } from "@ui/button/button.component";
import { MultilevelCheckboxItemComponent } from "./multilevel-checkbox-item/multilevel-checkbox-item.component";
import { IMultiLevelCheckbox, IMultiLevelCheckboxOutput } from "./model/IMultiLevelCheckbox";
import {
	MultiLevelCheckboxForm,
	MultiLevelCheckboxFormArray
} from "./model/multi-level-checkbox.form";
import { cloneDeep } from "lodash";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { Status } from "@ui/shared-resources/computed-types/status.type";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { InputTextComponent } from "../input-text/input-text.component";
import { FilterPipe } from "@shared/pipes/filter.pipe";
import { LoaderComponent } from "@ui/loaders/loader/loader.component";

@Component({
	standalone: true,
	selector: "app-multilevel-checkbox",
	templateUrl: "./multilevel-checkbox.component.html",
	styleUrls: ["./multilevel-checkbox.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "ui" }],
	imports: [
		CommonModule,
		TranslocoModule,
		ScrollDirective,
		PopoverModule,
		ChipComponent,
		IconComponent,
		LoaderContentComponent,
		InputCheckboxComponent,
		AccordionModule,
		ButtonComponent,
		MultilevelCheckboxItemComponent,
		ChipSetComponent,
		BlockEmptyComponent,
		InputTextComponent,
		FilterPipe,
    LoaderComponent
	]
})
export class MultilevelCheckboxComponent extends BaseControlComponent implements OnInit, OnChanges {
	@Input() headerText: string | null = "Select Value";
	@Input() inputList: IMultiLevelCheckbox[];
	@Input() inputFormGroup: FormGroup<MultiLevelCheckboxFormArray>;
	@Input() parentLabelTemplateRef: TemplateRef<any>;
	@Input() childLabelTemplateRef: TemplateRef<any>;

	@Input() displayChipStatus: Status = "none";
	@Input() displayChipIsRemovable: boolean = false;

	@Output() valueChanged: EventEmitter<IMultiLevelCheckboxOutput[]> = new EventEmitter<IMultiLevelCheckboxOutput[]>();

	public isTouched: boolean = false;
	public displayList: IMultiLevelCheckbox[];

	public translationLanguageEnum = TranslationLanguageEnum;
	public activeLanguage = TranslationLanguageEnum.ENGLISH;
	public isPopoverOpen: boolean = false;

	public displayChip: IChipSet[] = [];
	public searchTextControl: FormControl<string> = new FormControl();
	public searchTextValue: string = "";

	constructor(private translocoService: TranslocoService, private fb: FormBuilder) {
		super();
	}

	ngOnInit() {
		if (!this.inputFormGroup) {
			this.inputFormGroup = this.fb.group(new MultiLevelCheckboxFormArray());
		} else {
			this.setDefaultValues();
		}

		this.handleLanguageChange();

		this.searchTextControl.valueChanges.pipe(debounceTime(400), distinctUntilChanged()).subscribe(res => {
			this.searchTextValue = res ?? "";
		});
	}

	override ngOnChanges(changes: SimpleChanges) {
		if (changes["isReset"] && !changes["isReset"].firstChange) {
			this.isTouched = false;
		}
		if (changes["inputList"]) {
			this.displayList = cloneDeep(changes["inputList"].currentValue);
			this.setDefaultValues();
		}
	}

	get rowsData(): FormArray<FormGroup<MultiLevelCheckboxForm>> {
		return this.inputFormGroup.controls.selected_items;
	}

	get formValues() {
		return this.rowsData.getRawValue();
	}

	get isValid(): boolean {
		if (this.isRequired) {
			return (this.isTouched || this.inputFormGroup.controls.selected_items.touched) ? this.displayChip.length > 0 : true;
		} else {
			return true;
		}
	}

	private handleLanguageChange() {
		this.activeLanguage = this.translocoService.getActiveLang() as TranslationLanguageEnum;
		this.translocoService.langChanges$.pipe(takeUntil(this.unsubscribe$)).subscribe({
			next: lang => (this.activeLanguage = lang as TranslationLanguageEnum)
		});
	}

	private setDefaultValues() {
		const values: IMultiLevelCheckboxOutput[] =
			this.inputFormGroup?.controls?.selected_items?.getRawValue() as IMultiLevelCheckboxOutput[];

		const updatedInputList = this.displayList?.map(checkbox => {
			const relationship = values?.find(rel => rel.parent_id === checkbox.id);

			if (relationship) {
				checkbox.children?.forEach(child => {
					if (relationship?.child_ids && relationship.child_ids.includes(child.id)) {
						child.isChecked = true;
					}
				});

				checkbox.isChecked = checkbox.children.some(row => row?.isChecked);
			}

			return checkbox;
		});

		this.displayList = [...updatedInputList];

		if (this.displayList.length) {
			const selectedLabel: IChipSet[] = [];
			this.displayList
				.filter(row => row?.isChecked)
				.forEach(row => {
					const selectedChildren = row.children.filter(child => child?.isChecked);

					selectedLabel.push({
						id: row.id,
						value: `${row.value} : ${selectedChildren.map(child => child.value).join(", ")}`
					});
				});

			this.displayChip = selectedLabel ?? [];
		}
	}

	public itemValueChange() {
		const selectedIds: IMultiLevelCheckboxOutput[] = [];
		const selectedLabel: IChipSet[] = [];

		this.displayList
			.filter(row => row?.isChecked)
			.forEach(row => {
				const selectedChildren = row.children.filter(child => child?.isChecked);

				selectedIds.push({
					parent_id: row.id,
					parent_label: row?.value,
					child_ids: selectedChildren.map(child => child.id),
					child_labels: selectedChildren.map(child => child?.value) as (number | string)[]
				});

				selectedLabel.push({
					id: row.id,
					value: `${row.value} : ${selectedChildren.map(child => child.value).join(", ")}`
				});
			});

		this.rowsData.patchValue(selectedIds);
		this.valueChanged.emit(selectedIds);

		this.displayChip = selectedLabel ?? [];
	}

	public itemRemoved(event: IChipSet) {
		const rowIndex = this.displayList.findIndex(row => row.id === event.id);

		if (rowIndex > -1) {
			this.displayList[rowIndex].isChecked = false;
			this.displayList[rowIndex].children.forEach(row => (row.isChecked = false));

			this.itemValueChange();
		}
	}

	public overallClick(event: Event) {
		event.preventDefault();
		event.stopPropagation();
	}

	public resetSearch() {
		this.searchTextControl.patchValue("");
	}
}
