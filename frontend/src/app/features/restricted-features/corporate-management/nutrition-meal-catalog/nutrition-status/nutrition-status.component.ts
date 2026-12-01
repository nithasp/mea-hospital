import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { ActivatedRoute } from '@angular/router';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { CorpNutritionItemForm } from '@shared/models/forms/corp-nutrition-item.form';
import { ICommonFiltersV2 } from '@shared/models/interfaces/base/IFiltersV2';
import { NutritionItemWrapperService } from '@shared/services/local-services/wrapper/corp-nutrition-item-wrapper.service';
import { BlockInfoComponent } from '@ui/blocks/block-info/block-info.component';
import { CardInnerComponent } from '@ui/cards/card-inner/card-inner.component';
import { CardComponent } from '@ui/cards/card/card.component';
import { InputDateComponent } from '@ui/controls/input-date/input-date.component';
import { InputRadioComponent } from '@ui/controls/input-radio/input-radio.component';
import { IRadio } from '@ui/controls/input-radio/input-radio.interfaces';
import { InputSlideToggleComponent } from '@ui/controls/input-slide-toggle/input-slide-toggle.component';
import { InputTextComponent } from '@ui/controls/input-text/input-text.component';
import { SelectComponent } from '@ui/controls/select/select.component';

@Component({
  standalone: true,
  selector: 'app-nutrition-status',
  templateUrl: './nutrition-status.component.html',
  styleUrls: ['./nutrition-status.component.scss'],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpCatalogMaster" }],
  imports: [
    CommonModule,
		TranslocoModule,
		ReactiveFormsModule,
		CardComponent,
		InputTextComponent,
		SelectComponent,
		CardInnerComponent,
		InputSlideToggleComponent,
		InputRadioComponent,
		// InputDateComponent,
		// ButtonComponent,
		// IconComponent,
		MatCardModule,
    BlockInfoComponent,
    InputDateComponent
  ]
})
export class NutritionStatusComponent extends BaseComponent {
  @Input() nutritionStatusFormControl: FormGroup<CorpNutritionItemForm>;
  isEdit: boolean = false;
  is_active: boolean = false;
  isFirst: boolean = true;

  constructor(
    private NutritionItemService: NutritionItemWrapperService,
    private activateRoute: ActivatedRoute
	) {
		super();
	}


	ngOnInit(): void {
    // console.log(this.nutritionStatusFormControl, "nutrition");
    
    this.activateRoute.params.pipe(this.pickUntil()).subscribe((params: any) => {
      if (!!params.id) {
        this.isEdit = true;
      }
    })
    this.nutritionStatusFormControl.controls.is_active.valueChanges.pipe(this.pickUntil()).subscribe(res => {
      this.isFirst = false;
      this.is_active = Boolean(res);
    });
  }



  public accountCodeFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		search_in: "account_code",
		is_active: 1
	};

  accountCodeFilterApi = (filter: ICommonFiltersV2 | any) => {
		return this.NutritionItemService.getAuoCompleteAccountCode(filter);
	};

  get startMaxDate() {
		return null;
	}
}
