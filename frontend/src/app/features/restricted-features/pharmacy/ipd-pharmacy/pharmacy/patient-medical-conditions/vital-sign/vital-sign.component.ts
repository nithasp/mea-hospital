import { AfterViewInit, Component, OnInit } from '@angular/core';
import { BaseComponent } from '@shared/components/base/base.component';
import { TranslocoService } from "@jsverse/transloco";
import { TABLE_LOAD_DELAY } from '@shared/constants/utility';
import { OpdWrapperService } from '@shared/services/local-services/wrapper/opd-wrapper.service';
import { ITableColumn } from '@ui/tables/generic-table/model/generic-table.model';
import { VitalsViewModel } from '@shared/models/view/examination-note.view';
import { OPDPharmacyStateService } from '@shared/services/local-services/state/opd-pharmacy-state.service';
import { IPDPharmacyWrapperService } from '@shared/services/local-services/wrapper/ipd-pharmacy-wrapper.service';
import { finalize, merge, Observable } from 'rxjs';
import { IPDPharmacyStateService } from '@shared/services/local-services/state/ipd-pharmacy-state.service';
import { IPDPharmacyPatientOrderViewModel } from '@shared/models/view/ipd.pharmacy.orderlist.view';
import { IPatientOrderOutlet } from '@shared/models/interfaces/http/IPatientOrderOutlet';
import { getCurrentDateTime } from '@shared/functions/date.functions';
import { VItalSignIpdViewModal, VitalSignViewModel } from '@shared/models/view/vital-sign.view';
import { NurseStationJavaViewModel } from '@shared/models/view/nurse-station.view';

@Component({
  selector: 'app-vital-sign',
  templateUrl: './vital-sign.component.html',
  styleUrls: ['./vital-sign.component.scss']
})
export class VitalSignComponent extends BaseComponent implements OnInit, AfterViewInit {

	public columns: ITableColumn<VItalSignIpdViewModal>[] = [];

  public vitalSignList:VItalSignIpdViewModal[]
  public isLoading: boolean = false;
  public totalItems: number = 0;
  public pageNumber: number = 1;
  public isPopoverOpen: boolean = false;
  public visitOutletObservable$: Observable<IPDPharmacyPatientOrderViewModel | NurseStationJavaViewModel | null>;
  admission_id: any;
 
  constructor(
		private translocoService: TranslocoService,
   private ipdPharmacyWrapperService: IPDPharmacyWrapperService,
   private ipdPharmacyStateService: IPDPharmacyStateService,
	) {
		super();
	}

  ngOnInit() {
    this.visitOutletObservable$ = merge(
      this.ipdPharmacyStateService._currentIPDVisit$,
      this.ipdPharmacyStateService._currentOutletInfo$
    );
    this.visitOutletListener();

  }

  ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}


  private visitOutletListener() {
    this.visitOutletObservable$.pipe(this.pickUntil()).subscribe((res: any) => {
      if (res) {
        if (res?.visit_id) {
          this.admission_id = res?.admission_number; 
          this.getVitalSignList()
        }
      }
    })
  }
  private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("date_and_time", {}, "pharmacy"),
				valueFieldPath: null,
				fieldId: "date_and_time",
				width: "20%",
				sortable: true,
      formatter(rowData, colDef) {
        const timeMappingValue:any = {
          "22:00": "10:00 pm",
          "18:00": "06:00 pm",
          "14:00": "02:00 pm",
          "10:00": "10:00 am",
          "06:00": "06:00 am",
          "02:00": "02:00 am",
        }
        console.log(timeMappingValue ,rowData.time );
          return rowData?.date ? `${rowData.date} / ${timeMappingValue[rowData.time]}` : rowData.updated_at;
        }
			},
			{
				columnLabel: this.translocoService.selectTranslate("Temp(°c)", {}, "pharmacy"),
				valueFieldPath: ["temp"],
				fieldId: "temp",
				width: "15%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("RR(bpm)", {}, "pharmacy"),
				valueFieldPath: ["rr"],
				fieldId: "rr",
				width: "10%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("PR(mpm)", {}, "pharmacy"),
				valueFieldPath: ["pr"],
				fieldId: "pr",
				width: "10%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("o2_sat", {}, "pharmacy"),
				valueFieldPath: ["sp_o2"],
				fieldId: "sp_o2",
				width: "10%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("BP(mm Hg)", {}, "pharmacy"),
				fieldId: "bp",
				width: "10%",
        formatter(rowData, colDef) {
          return `${rowData?.systolic ?? '-' } / ${rowData?.diastolic ?? '-'}`;
        }
			},
      {
				columnLabel: this.translocoService.selectTranslate("pain_scale", {}, "pharmacy"),
				valueFieldPath: ["pain_scale"],
				fieldId: "pain_scale",
				width: "10%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("height", {}, "pharmacy"),
				valueFieldPath: ["height"],
				fieldId: "height",
				width: "10%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("weight", {}, "pharmacy"),
				valueFieldPath: ["weight"],
				fieldId: "weight",
				width: "10%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("bmi", {}, "pharmacy"),
				valueFieldPath: ["bmi"],
				fieldId: "bmi",
				width: "10%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("bsa", {}, "pharmacy"),
				valueFieldPath: ["bsa"],
				fieldId: "bsa",
				width: "10%"
			},
		];
	}
  public getVitalSignList() {
 

    this.isLoading = true; 
    let payload = {
      admission_ref: this.admission_id,
      date: {
        type: "exact",
        date: getCurrentDateTime("DD-MM-YYYY").toString()
      }
    };
  
    this.ipdPharmacyWrapperService.getVitalSigns(payload)
      .pipe(
        finalize(() => (this.isLoading = false))
      )
      .subscribe({
        next: (res) => {
          const mappedVitalSignData = res.vital_sign_ipds.map((item, index) => {
            const vitalSingData  = item;
                if(index > 2){
                  vitalSingData.height = res.other_vital_infos[0].height_one;
                  vitalSingData.weight = res.other_vital_infos[0].weight_one;
                }else {
                    vitalSingData.height = res.other_vital_infos[0].height_two;
                    vitalSingData.weight = res.other_vital_infos[0].weight_two;
                }
                let  bsaValue  =  (+(vitalSingData.height ?? 0) * (vitalSingData.weight ?? 0)) / 3600;
                bsaValue = Number(Math.sqrt(bsaValue).toFixed(2));
                vitalSingData.bsa = bsaValue;

                let bmiValue =    (+(vitalSingData.weight ?? 0) /
                ((+(vitalSingData.height ?? 0) / 100) *
                (+(vitalSingData.height ?? 0) / 100)))
                bmiValue = parseFloat(bmiValue.toFixed(2));
                vitalSingData.bmi = bmiValue;

            return vitalSingData;
          })
          this.vitalSignList = mappedVitalSignData;
         
        },
        error: (err) => {
          console.error('Error occurred:', err);
    
        }
      });
  }
  

  public openNote(data:any){
    this.isPopoverOpen = true;
  }
}
