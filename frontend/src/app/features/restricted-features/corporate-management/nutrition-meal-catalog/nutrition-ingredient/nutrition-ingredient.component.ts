import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { CardComponent } from "@ui/cards/card/card.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { BaseComponent } from "@shared/components/base/base.component";
import { IChipInputs } from "@ui/chips/chips.interfaces";
import { InputChipsComponent } from "@ui/chips/input-chips/input-chips.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { IconComponent } from "@ui/icon/icon.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { ButtonComponent } from "@ui/button/button.component";
import { ITableRowClassFormatter } from "@ui/tables/generic-table/model/generic-table.model";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { MatCardModule } from "@angular/material/card";
import { FormArray, FormBuilder, FormGroup, Validators } from "@angular/forms";
import {
	CorpNutritionIngredientItemForm,
	CorpNutritionIngredientItemFormModel,
	CorpNutritionItemForm
} from "@shared/models/forms/corp-nutrition-item.form";
import { TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { CommonModule } from "@angular/common";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { NutritionItemWrapperService } from "@shared/services/local-services/wrapper/corp-nutrition-item-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { formatChipset } from "@shared/functions/utility.functions";

@Component({
	standalone: true,
	selector: "app-nutrition-ingredient",
	templateUrl: "./nutrition-ingredient.component.html",
	styleUrls: ["./nutrition-ingredient.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpCatalogMaster" }],
	imports: [
		CommonModule,
		TranslocoModule,
		CardComponent,
		BlockInfoComponent,
		InputChipsComponent,
		InputTextComponent,
		SelectComponent,
		CardInnerComponent,
		InputSlideToggleComponent,
		InputTextareaComponent,
		InputCheckboxComponent,
		IconComponent,
		GenericTableModule,
		ButtonComponent,
		InputRadioComponent,
		MatCardModule,
    ChipSetComponent
	]
})
export class NutritionIngredientComponent extends BaseComponent implements OnInit {
	@Input() keyWords: IChipInputs[] = [];
	@Input() nutritionIngredientRawData: any[];
	@Input() ingredientFormControl: FormGroup<CorpNutritionItemForm>;
	@Output() tableDataChanged: EventEmitter<any[]> = new EventEmitter<any[]>();
	@Input() nutritionItemId: number | string;
	@Input() mode: string;

	public columns: any[] = [];
	public item: any = [];
	public isLoading: boolean = false;
	public rowClassFormatter: ITableRowClassFormatter;
	public isCommonTypeAdded: boolean = false;
	public nutrition_value_data: any = {};

	public unitEnglishFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		search_in: "unit_english",
		module: "nutrition_meal",
		type: "ingredient",
		is_active: 1
	};

  public ingredientItemFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		search_in: "ingredientItemName",
    is_active: 1
	};

	public orderEnglishUnitApi = (filter: ICommonFiltersV2 | any) => {
		filter.module = "nutrition_meal";
		filter.type = "ingredient";
		return this.NutritionItemService.getAutoCompleteEnglishUnit(filter);
	};

	ngOnInit(): void {
		if (this.nutritionItemId) {
			this.onSelected;
		}
	}

	constructor(
		private translocoService: TranslocoService,
		private fb: FormBuilder,
		private cdRef: ChangeDetectorRef,
		private NutritionItemService: NutritionItemWrapperService
	) {
		super();
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("ingredient_name", {}, "corpCatalogMaster"),
				valueFieldPath: ["ingredient_name"],
				fieldId: "ingredient_name",
				minWidth: 250,
				width: "23%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("nutrition_value", {}, "corpCatalogMaster"),
				valueFieldPath: ["nutrition_value"],
				fieldId: "nutrition_value",
				width: "23%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("quantity", {}, "corpCatalogMaster"),
				valueFieldPath: ["quantity"],
				fieldId: "quantity",
				width: "23%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("unit", {}, "corpCatalogMaster"),
				valueFieldPath: ["unit"],
				fieldId: "unit",
				width: "23%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("calorie", {}, "corpCatalogMaster"),
				valueFieldPath: ["calorie"],
				fieldId: "calorie",
				width: "23%"
			}
		];
	}
	public form: FormGroup = this.fb.group({ ingredient: this.fb.array([]) });

	get rowsData(): FormArray<FormGroup<CorpNutritionIngredientItemForm>> {
		return this.ingredientFormControl.controls.nutrition_item_ingredient_list;
	}
	get formValues() {
		return this.rowsData.getRawValue();
	}

	public loadList() {
		let formData = this.fb.group<CorpNutritionIngredientItemForm>(new CorpNutritionIngredientItemForm());
		this.rowsData.push(formData);
	}

	public itemSource: IRadio[] = [
		{
			value: "local",
			label: "Local",
			thaiLabel: "ท้องถิ่น"
		},
		{
			value: "original",
			label: "Original",
			thaiLabel: "ต้นฉบับ"
		}
	];

	public ingredientCategoryApi = (filters: ICommonFiltersV2 | any) => {
		filters.search_in = "ingredientItemName";
		filters.is_active = 1;
		return this.NutritionItemService.getIngredientFroAutoComplete(filters);
	};

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
			if (this.mode === "add" && this.rowsData.length === 0) {
				this.loadList();
			} else {

        this.rowsData.value.forEach((nutritionRowData, index) => {
          this.keyWords = [];
          if(nutritionRowData.nutrition_value_list && nutritionRowData.nutrition_value_list.length){

            for(const nutrition of nutritionRowData.nutrition_value_list){
              if(nutrition.is_active){
                this.keyWords.push({
                  id: nutrition.id,
                  value: nutrition.nutrition_value_name
                });
              }
            }
            this.nutrition_value_data[index] = {nutritionList: this.keyWords};
          }
        });
			}
		}, TABLE_LOAD_DELAY);
	}

  public formatKeyWords(index: number) {
    let dataSet: any = [];
    if(this.nutrition_value_data[index]){
      let nutritionNameList: string[] = [];
      for(const nutrition of this.nutrition_value_data[index].nutritionList){
        nutritionNameList.push(nutrition.value);
      }
      dataSet = formatChipset(nutritionNameList);
    }
		return dataSet;
	}

	public getChipDisplayCount(index: number) {
    let activeNutritionList = (this.nutrition_value_data[index]) ? this.nutrition_value_data[index].nutritionList : [];
		return activeNutritionList.length ?? 1;
	}

	public addNewRow() {
		this.rowsData.push(this.fb.group<CorpNutritionIngredientItemForm>(new CorpNutritionIngredientItemForm()));
	}

	public removeRow(index: number) {
		this.rowsData.removeAt(index);
    if(this.nutrition_value_data[index]) delete this.nutrition_value_data[index];
	}

	public onSelected(event: any, index: any) {
		const selectedIngredientId = event;
    this.keyWords = [];

    if(!selectedIngredientId){
      this.ingredientFormControl.controls.nutrition_item_ingredient_list.at(index).controls.quantity.clearValidators();
      this.ingredientFormControl.controls.nutrition_item_ingredient_list.at(index).controls.calorie.clearValidators();
      this.ingredientFormControl.controls.nutrition_item_ingredient_list.at(index).controls.unit_id.clearValidators();
      this.ingredientFormControl.controls.nutrition_item_ingredient_list.at(index).controls.nutrition_value_list.setValue(null);
      this.ingredientFormControl.controls.nutrition_item_ingredient_list.at(index).controls.quantity.updateValueAndValidity();
      this.ingredientFormControl.controls.nutrition_item_ingredient_list.at(index).controls.calorie.updateValueAndValidity();
      this.ingredientFormControl.controls.nutrition_item_ingredient_list.at(index).controls.unit_id.updateValueAndValidity();
      this.cdRef.detectChanges();
    } else{

      const nutritionValues = event.data.nutrition_value_list;
      if (nutritionValues) {

        for(const nutrition of nutritionValues){
          if(nutrition.is_active){
            this.keyWords.push({
              id: nutrition.nutrition_value.id,
              value: nutrition.nutrition_value.nutrition_value_name
            });
          }
        }

        this.nutrition_value_data[index] = {nutritionList: this.keyWords};

        this.ingredientFormControl.controls.nutrition_item_ingredient_list.at(index).controls.quantity.addValidators([Validators.required, Validators.maxLength(99)]);
        this.ingredientFormControl.controls.nutrition_item_ingredient_list.at(index).controls.calorie.addValidators([Validators.required, Validators.maxLength(9999)]);
        this.ingredientFormControl.controls.nutrition_item_ingredient_list.at(index).controls.unit_id.setValidators([Validators.required]);
        this.ingredientFormControl.controls.nutrition_item_ingredient_list.at(index).controls.quantity.updateValueAndValidity();
        this.ingredientFormControl.controls.nutrition_item_ingredient_list.at(index).controls.calorie.updateValueAndValidity();
        this.ingredientFormControl.controls.nutrition_item_ingredient_list.at(index).controls.unit_id.updateValueAndValidity();
        this.cdRef.detectChanges();
      } else {
        this.keyWords = [];
        if(this.nutrition_value_data[index]) delete this.nutrition_value_data[index];
      }
    }
	}
}
