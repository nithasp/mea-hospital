import { CommonModule } from "@angular/common";
import { AfterViewInit, Component, Input, OnInit } from "@angular/core";
import { FormGroup, ReactiveFormsModule } from "@angular/forms";
import { MatCardModule } from "@angular/material/card";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { CorpNutritionItemForm } from "@shared/models/forms/corp-nutrition-item.form";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { SharedHttpService } from "@shared/services/global-services/http/shared-http.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { BaseComponent } from "@shared/components/base/base.component";
import { TABLE_LOAD_DELAY } from "@shared/constants/utility";

@Component({
	standalone: true,
	selector: "app-nutrition-roomgrade",
	templateUrl: "./nutrition-roomgrade.component.html",
	styleUrls: ["./nutrition-roomgrade.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpCatalogMaster" }, SharedWrapperService, SharedHttpService],
	imports: [
		CommonModule,
		TranslocoModule,
		ReactiveFormsModule,
		CardComponent,
		InputTextComponent,
		SelectComponent,
		CardInnerComponent,
		InputRadioComponent,
		MatCardModule,
		BlockInfoComponent
	]
})
export class NutritionRoomgradeComponent extends BaseComponent implements OnInit, AfterViewInit{
	@Input() roomGradeFormControl: FormGroup<CorpNutritionItemForm>;
	public room_grade: IRadio[] = [
		{
			value: "all",
			label: "All"
			// thaiLabel: "ท้องถิ่น"
		},
		{
			value: "custom",
			label: "Custom"
			// thaiLabel: "ต้นฉบับ"
		}
	];
  public roomTypeList: AutoCompleteOption<any>[] = [];
  public isCustomSelected: boolean = false;

  constructor(
    private sharedWrapperService: SharedWrapperService
  ){
    super();
  }
  
  ngOnInit(){
    if(this.roomGradeFormControl && this.roomGradeFormControl.controls && !this.roomGradeFormControl.controls.room_grade_type.value) {
      this.roomGradeFormControl.controls.room_grade_type.setValue("all");
    }
    this.getEnum();
  }

  ngAfterViewInit() {
		setTimeout(() => {
      if(this.roomGradeFormControl.controls.room_type_obj && this.roomGradeFormControl.controls.room_type_obj.value){
        let selectedRoom = this.roomGradeFormControl.controls.room_type_obj.value;
        this.roomGradeFormControl.controls.room_type.setValue(selectedRoom.room_id);
        this.isCustomSelected = true;
      }

		}, TABLE_LOAD_DELAY);
	}

  getEnum(){
    this.sharedWrapperService.getRoomType({
      is_active: 1
    }).pipe(this.pickFirstOrUntil()).subscribe((response: any) => {
      this.roomTypeList = response
    });
  }

  onRoomGradeChange(data: string){
    this.isCustomSelected = false;
    if(data == "custom"){
      this.isCustomSelected = true;
    }    
  }
}
