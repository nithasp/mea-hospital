import { Component, Input } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { CorpNutritionItemViewModel } from "@shared/models/view/corp-nutrition-item.view";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { formatChipset } from "@shared/functions/utility.functions";

@Component({
	selector: "app-nutrition-item-content-view",
	templateUrl: "./nutrition-item-content-view.component.html",
	styleUrls: ["./nutrition-item-content-view.component.scss"]
})
export class NutritionItemContentViewComponent {
	@Input() viewModalData: CorpNutritionItemViewModel;
	public statusEnum = StatusEnum;
	public valueColumns: any[] = [
		{
			columnLabel: this.translocoService.selectTranslate("ingredient_id", {}, "corpCatalogMaster"),
			valueFieldPath: ["ingredient_id"],
			fieldId: "ingredient_id",
			width: "15%"
		},
		{
			columnLabel: this.translocoService.selectTranslate("ingredient_name", {}, "corpCatalogMaster"),
			valueFieldPath: ["ingredient_name"],
			fieldId: "ingredient_name",
			width: "40%"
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

	ngOnInit(): void {
	}

	constructor(private translocoService: TranslocoService) {}

  public formatKeyWords(row: any) {
    let dataSet: any = [];
    if(row.nutrition_value_list && row.nutrition_value_list.length){
      let nutritionNameList: string[] = [];
      for(const nutrition of row.nutrition_value_list){
        if(nutrition.is_active){
          nutritionNameList.push( nutrition.nutrition_value_name);
        }
      }
      dataSet = formatChipset(nutritionNameList);
    }
		return dataSet;
	}

	public getChipDisplayCount(chipData: [] | any) {
    let activeNutritionList = (chipData && chipData.length) ? chipData.filter((nutrition: any) => nutrition.is_active) : [];
		return activeNutritionList?.length ?? 1;
	}
}
