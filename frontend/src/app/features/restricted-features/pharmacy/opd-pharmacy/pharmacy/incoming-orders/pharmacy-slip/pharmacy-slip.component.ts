import { AfterViewInit, ChangeDetectorRef, Component, Inject, OnInit } from '@angular/core';
import { FormControl, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { DAYJS_DATE_FORMAT, TIME_PAYLOAD_FORMAT } from '@shared/constants/date-time';
import { TABLE_LOAD_DELAY } from '@shared/constants/utility';
import { TranslationLanguageEnum } from '@shared/enums/translation-language.enum';
import { formatDate, formatLocalDateTime, getCurrentDateTime, getCurrentLocalDateTime, isBefore, parseDate } from '@shared/functions';
import { IPatientOrderOutlet } from '@shared/models/interfaces/http/IPatientOrderOutlet';
import { IPharmacyOrderMedication } from '@shared/models/interfaces/http/IPharmacyOrderMedication';
import { IPharmacyOrderSlip } from '@shared/models/interfaces/http/IPharmacyOrderSlip';
import { IPharmacyOrderSupply } from '@shared/models/interfaces/http/IPharmacyOrderSupply';
import { LocaleService } from '@shared/services/global-services/base/locale.service';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { AuthenticationService } from '@shared/services/global-services/http/authentication.service';
import { OPDPharmacyStateService } from '@shared/services/local-services/state/opd-pharmacy-state.service';
import { AppUserWrapperService } from '@shared/services/local-services/wrapper/app-user-wrapper.service';
import { OpdPharmacyWrapperService } from '@shared/services/local-services/wrapper/opd-pharmacy-wrapper.service';
import { AutoCompleteOption } from '@ui/shared-resources/class/auto-complete.class';
import { ITableColumn } from '@ui/tables/generic-table/model/generic-table.model';
import { DateAdapter } from "@angular/material/core";
import { finalize, tap } from 'rxjs';

@Component({
  selector: 'app-pharmacy-slip',
  templateUrl: './pharmacy-slip.component.html',
  styleUrls: ['./pharmacy-slip.component.scss']
})
export class PharmacySlipComponent extends BaseComponent implements OnInit, AfterViewInit {

  public outletControl = new FormControl(0);
  public medicationOrderColumns: ITableColumn<IPharmacyOrderMedication>[] = [];
  public supplyOrderColumns: ITableColumn<IPharmacyOrderSupply>[] = [];
  public isView: boolean;
  public isAdd: boolean;
  public pickup_date = new FormControl('', [Validators.required]);
  public pickup_time = new FormControl('', [Validators.required]);
  public todayDate = getCurrentDateTime();
  public currentTime = getCurrentLocalDateTime(TIME_PAYLOAD_FORMAT);
  public pharmacyOrderSlip: IPharmacyOrderSlip | any;
  public isLoading: boolean = false;
  public createAt: string;
  public isUpdatingLanguage = false;
  public activeLanguage: string ='';
  public translationLanguageEnum = TranslationLanguageEnum;


  constructor(
    private matDialogRef: MatDialogRef<PharmacySlipComponent>,
    @Inject(MAT_DIALOG_DATA)
    public data: { category: string, outletId: number , outletsList: Array<AutoCompleteOption<IPatientOrderOutlet>>; },
    private opdPharmacyWrapperService: OpdPharmacyWrapperService,
    private translocoService: TranslocoService,
    private utilityService: UtilityService,
    private opdPharmacyStateService: OPDPharmacyStateService,
    private _localeService: LocaleService,
		private authenticationService: AuthenticationService,
    private  cdr: ChangeDetectorRef,
    private _adapter: DateAdapter<any>
  ) {
    super()
  }

  ngOnInit(): void {
    const activeLang = this.translocoService.getActiveLang();
		this._localeService.setSystemLanguage(activeLang, this._adapter);
		this.setActiveLangText(activeLang as TranslationLanguageEnum);
    console.log(this.data.outletId);
    if(this.data.outletId){
      this.outletControl.setValue(this.data.outletId);
    }
    this.getSlipDetails(null);
  }


  ngAfterViewInit() {
		setTimeout(() => {
      this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

  private setTableConfig(){
      this.medicationOrderColumns = [
        {
          columnLabel: this.translocoService.selectTranslate("order_type", {}, "pharmacy"),
          valueFieldPath: null,
          fieldId: "order_type",
          width: "15%",
          formatter(rowData, colDef) {
            return `Medication`
          }
        },
        {
          columnLabel: this.translocoService.selectTranslate("item_name", {}, "pharmacy"),
          valueFieldPath: ['drug_item_id', 'item_name'],
          fieldId: "item_name",
          width: "25%",
        },
        {
          columnLabel: this.translocoService.selectTranslate("prescription_template", {}, "pharmacy"),
          valueFieldPath: null,
          fieldId: "prescription_templated",
          width: "40%",
        },
        {
          columnLabel: this.translocoService.selectTranslate("quantity_dur", {}, "pharmacy"),
          valueFieldPath: ['medication_item_quantity'],
          fieldId: "medication_item_quantity",
        },
        {
          columnLabel: this.translocoService.selectTranslate("outlet", {}, "pharmacy"),
          valueFieldPath: ['outlet_id', 'outlet_id'],
          fieldId: "outlet_id",
        },
      ];

      this.supplyOrderColumns = [
        {
          columnLabel: this.translocoService.selectTranslate("order_type", {}, "pharmacy"),
          valueFieldPath: null,
          fieldId: "order_type",
          width: "15%",
          formatter(rowData, colDef) {
            return `Supply`
          }
        },
        {
          columnLabel: this.translocoService.selectTranslate("item_name", {}, "pharmacy"),
          valueFieldPath: ['supply_master', 'item_name_english'],
          fieldId: "item_name",
          width: "25%",
        },
        {
          columnLabel: this.translocoService.selectTranslate("instruction", {}, "pharmacy"),
          valueFieldPath: ['instruction'],
          fieldId: "instruction",
          width: "40%",
        },
        {
          columnLabel: this.translocoService.selectTranslate("quantity_dur", {}, "pharmacy"),
          valueFieldPath: ['supply_quantity'],
          fieldId: "supply_quantity",
          width: "10%",
        },
        {
          columnLabel: this.translocoService.selectTranslate("outlet", {}, "pharmacy"),
          valueFieldPath: ['outlet', 'outlet_id'],
          fieldId: "outlet",
          width: "10%",
        },

      ];
  }

  onSaveMedicationPickUpSlip(){
    this.pickup_date.markAllAsTouched();
    this.pickup_time.markAllAsTouched();
    if(this.pickup_date.invalid || this.pickup_time.invalid){
      return
    }
    const payload = {
      pickup_date : formatDate(this.pickup_date.value ?? '' , DAYJS_DATE_FORMAT) ,
      pickup_time : this.pickup_time.value ?? ''
    }
    this.opdPharmacyWrapperService.updateSlip(payload, this.pharmacyOrderSlip.id).pipe(this.pickFirstOrUntil()).subscribe({
      next: (res)=>{
        const successMessage = this.translocoService.translate("item_updated_successfully", {}, "pharmacy");
        this.utilityService.showSnackBarCloseLabel(successMessage);
        this.matDialogRef.close();
      },
      error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
    })
  }

  onEdit(){
    this.isView = false;
    this.isAdd = true;
    if(this.pharmacyOrderSlip.pickup_date){
      console.log(this.pharmacyOrderSlip.pickup_date)
      const date  = parseDate(this.pharmacyOrderSlip.pickup_date , 'DD-MM-YYYY' , 'YYYY-MM-DD');
      console.log(date);
      this.pickup_date.setValue(date);
    }
    if(this.pharmacyOrderSlip.pickup_time){
      this.pickup_time.setValue(this.pharmacyOrderSlip.pickup_time)
    }
  }

  onClose(){
    this.matDialogRef.close();
  }

  get minTime(): string{
    if(this.pickup_date.value){
      const pickDate = formatDate(this.pickup_date.value ?? '', DAYJS_DATE_FORMAT);
      const today = formatDate(this.todayDate , DAYJS_DATE_FORMAT);
      if(today === pickDate){
      return  this.currentTime;
      }else {
        return  '00:00';
      }
    }
    return  this.currentTime;
  }

  public getSlipDetails(outlet: AutoCompleteOption<IPatientOrderOutlet> | null){
    this.isLoading = true;
    const filters = {
      outlet_id: outlet ? outlet.id : this.outletControl.value ?? 0,
      visit_uuid: this.opdPharmacyStateService.currentOPDVisit?.visit_uuid ?? ''
    }
    this.opdPharmacyWrapperService.getPharmacySlip(filters).pipe(this.pickFirstOrUntil())
    .pipe(
      this.pickFirstOrUntil(),
      finalize(() => (this.isLoading = false))
    )
    .subscribe({
      next :(res)=>{
            this.pharmacyOrderSlip = res ?? {};
            if(this.pharmacyOrderSlip.pickup_date || this.pharmacyOrderSlip.pickup_time){
              this.isView = true;
              this.createAt = formatLocalDateTime(this.pharmacyOrderSlip?.created_at, "DD-MM-YYYY, hh:mm a")
            }else {
              this.isAdd = true;
              this.pickup_date.setValue(this.pharmacyOrderSlip.pickup_date);
              this.pickup_time.setValue(this.pharmacyOrderSlip.pickup_time);
            }
      },
      error: err =>{ 
        this.pharmacyOrderSlip = null;
      }
    })
  }

  
	public getPrescriptionText(row: IPharmacyOrderMedication) {
    console.log(row)
		return row.prescription_item
			.map(item => {
				const intakes = [
					item.route_action_id.action_name,
					`${item.prescription_quantity} ${item.prescription_unit?.unit_english}`,
					`${item.frequency_id.frequency_name}`,
					`${item.intake_id.intake_name} ${item.intake_options.map(item => item.intake_option_id.option_name).toString()}`
				];

				return intakes.join(" / ");
			})
			.join("\n");
	}

  public setActiveLangText(lang: TranslationLanguageEnum) {
		this.activeLanguage = lang === TranslationLanguageEnum.ENGLISH ? "English (UK)" : "Thai";
	}

  public 	onLangChange(event: MouseEvent, selectedLang: TranslationLanguageEnum) {
		if (this.translocoService.getActiveLang() === selectedLang) {
			return;
		}
		event.preventDefault();
		this.authenticationService.currentUser$
			.pipe(this.pickFirstOrUntil())
			.pipe(
				tap({
					subscribe: () => (this.isUpdatingLanguage = true),
					finalize: () => (this.isUpdatingLanguage = false)
				})
			)
			.subscribe({
				next: () => {
					this.utilityService.showSnackBarCloseLabel(
						this.translocoService.translate("Language updated successfully", {}, "shared")
					);
					this.translocoService.setActiveLang(selectedLang);
					this.setActiveLangText(selectedLang);
					this.cdr.detectChanges();
					this._localeService.setSystemLanguage(selectedLang, this._adapter);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

}
