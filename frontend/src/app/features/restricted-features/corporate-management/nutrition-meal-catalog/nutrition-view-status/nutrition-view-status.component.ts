import { Component, Input, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { ITmt } from "@shared/models/interfaces/http/ITmt";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { CorpLabGroupViewModel } from "@shared/models/view/corp-lab-group.view";
import { CorpLabItemViewModel } from "@shared/models/view/corp-lab-item.view";
import { CorpNutritionItemViewModel } from "@shared/models/view/corp-nutrition-item.view";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { BaseComponent } from "@shared/components/base/base.component";

@Component({
  selector: 'app-nutrition-view-status',
  standalone: true,
	imports: [CommonModule, TranslocoModule, ChipStatusComponent, ChipSetComponent, IsEmptyPipe, BlockInfoComponent, GenericTableModule],
  templateUrl: './nutrition-view-status.component.html',
  styleUrls: ['./nutrition-view-status.component.scss'],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corporateManagement" }]
})
export class NutritionViewStatusComponent extends BaseComponent implements OnInit{
	@Input() viewModalData: CorpNutritionItemViewModel;
  public roomList: any = [];
	public statusEnum = StatusEnum;
  public roomColumns: any[] = [
		{
			columnLabel: this.translocoService.selectTranslate("room_id", {}, "corpCatalogMaster"),
			valueFieldPath: ["room_id"],
			fieldId: "room_id",
			width: "20%",
			class: "align-top"
		},
		{
			columnLabel: this.translocoService.selectTranslate("room_name", {}, "corpCatalogMaster"),
			valueFieldPath: ["room_name"],
			fieldId: "room_name",
			width: "80%"
		}
	];

  constructor(private translocoService: TranslocoService){
    super();
  }

  ngOnInit(): void {
    if(this.viewModalData && this.viewModalData.room_type_obj){
      this.roomList.push(this.viewModalData.room_type_obj);
    }
  }

	public formatTmt(row: any) {
		const typeList = row ?? [];

		return typeList?.map((ele: ITmt) => {
			return { id: ele.id, value: ele.tmt_name };
		}) as IChipSet[];
	}

	public getChipDisplayCount(chipData: [] | any) {
		return chipData?.length ?? 1;
	}
}
