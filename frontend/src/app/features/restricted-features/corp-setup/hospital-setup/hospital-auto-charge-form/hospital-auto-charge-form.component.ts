import { Component, Input, OnChanges, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { CURRENCY_SYMBOL } from '@shared/constants/utility';
import { AutoChargeTypeEnum } from '@shared/enums/corp-hospital.enum';
import { HospitalBasicDetailForm, HospitalBasicDetailFormModel } from '@shared/models/forms/hospital.form';
import { HospitalViewModel } from '@shared/models/view/hospital.view';
import { FormService } from '@shared/services/global-services/base/form.service';
import { AutoCompleteOption } from '@ui/shared-resources/class/auto-complete.class';

@Component({
  selector: 'app-hospital-auto-charge-form',
  templateUrl: './hospital-auto-charge-form.component.html',
  styleUrls: ['./hospital-auto-charge-form.component.scss']
})
export class HospitalAutoChargeFormComponent extends BaseComponent implements OnInit {
  @Input() hospitalData: HospitalViewModel;

	public autoChargeFormGroup: FormGroup<HospitalBasicDetailForm>;
  public currencySymbol = CURRENCY_SYMBOL;
  public autoChargeOptions: Array<AutoCompleteOption<any>> = [
		{
			id: AutoChargeTypeEnum.FIRSTVISIT,
			value: this.translocoService.translate('first_visit', {}, 'corpSetup'),
			data: null
		},
		{
			id: AutoChargeTypeEnum.EVERYVISIT,
			value: this.translocoService.translate('every_visit', {}, 'corpSetup'),
			data: null
		},
	];

	constructor(
		private fb: FormBuilder,
		private translocoService: TranslocoService,
		private formService: FormService
	) {
		super();
	}

	ngOnInit() {
		this.initializeForm();
	}

  public autoChargeValueChanged(value: boolean) {
		if (value) {
			this.autoChargeFormGroup.controls.autoChargeType.setValidators([Validators.required]);
      this.autoChargeFormGroup.controls.autoChargeFee.setValidators([Validators.required]);
		} else {
      this.autoChargeFormGroup.controls.autoChargeType.clearValidators();
			this.autoChargeFormGroup.controls.autoChargeFee.clearValidators();
      this.autoChargeFormGroup.controls.autoChargeType.reset();
			this.autoChargeFormGroup.controls.autoChargeFee.reset();
		}
    
  }

  public initializeForm() {
		this.autoChargeFormGroup = this.fb.group<HospitalBasicDetailForm>(new HospitalBasicDetailForm());
		if (this.hospitalData) {
			this.autoChargeFormGroup.patchValue(HospitalBasicDetailFormModel.mapFromViewModel(this.hospitalData));
			this.formService.setInitialFormValue(this.autoChargeFormGroup.value);
		}
	}

}
