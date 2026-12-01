import { AfterViewInit, Component, OnInit } from '@angular/core';
import { BaseComponent } from '@shared/components/base/base.component';
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { TABLE_LOAD_DELAY } from '@shared/constants/utility';
import { OpdWrapperService } from '@shared/services/local-services/wrapper/opd-wrapper.service';
import { ITableColumn } from '@ui/tables/generic-table/model/generic-table.model';
import { VitalsViewModel } from '@shared/models/view/examination-note.view';
import { OPDPharmacyStateService } from '@shared/services/local-services/state/opd-pharmacy-state.service';
import { formatDateTime } from '@shared/functions';


@Component({
  selector: 'app-vital-sign',
  templateUrl: './vital-sign.component.html',
  styleUrls: ['./vital-sign.component.scss']
})
export class VitalSignComponent extends BaseComponent implements OnInit, AfterViewInit {

	public columns: ITableColumn<VitalsViewModel>[] = [];

  public vitalSignList: VitalsViewModel[] = []
  public isLoading: boolean = false;
  public totalItems: number = 0;
  public pageNumber: number = 1;
  public isPopoverOpen: boolean = false;

  constructor(
		private translocoService: TranslocoService,
		private opdWrapperService: OpdWrapperService,
		private opdPharmacyStateService: OPDPharmacyStateService,
	) {
		super();
	}

  ngOnInit() {
  }

  ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
			this.getVitalSignList();
		}, TABLE_LOAD_DELAY);
	}

  private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("date_and_time", {}, "pharmacy"),
				valueFieldPath: null,
				fieldId: "date_and_time",
				width: "20%",
				sortable: true,
        show: true,
        disabled: true,
      formatter(rowData, colDef) {
          return rowData?.recorded_date ? `${rowData.recorded_date} ${rowData.recorded_time}` : rowData.updated_at;
        }
			},
			{
				columnLabel: this.translocoService.selectTranslate("BP (mm Hg)", {}, "pharmacy"),
				valueFieldPath: ["bp_diastolic"],
				fieldId: "bp_data",
				width: "15%",
        show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Temp(°c)", {}, "pharmacy"),
				valueFieldPath: ["temp"],
				fieldId: "temp",
        show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("PR(bpm)", {}, "pharmacy"),
				valueFieldPath: ["pr"],
				fieldId: "pr",
        show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("RR/min", {}, "pharmacy"),
				valueFieldPath: ["rr"],
				fieldId: "rr",
        show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("o2_sat", {}, "pharmacy"),
				valueFieldPath: ["o2_sat"],
				fieldId: "o2_sat",
        show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("height", {}, "pharmacy"),
				valueFieldPath: ["height"],
				fieldId: "height",
        width: "10%",
        show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("weight", {}, "pharmacy"),
				valueFieldPath: ["weight"],
				fieldId: "weight",
        width: "10%",
        show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("bmi", {}, "pharmacy"),
				valueFieldPath: ["bmi"],
				fieldId: "bmi",
        show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("bsa", {}, "pharmacy"),
				valueFieldPath: ["bsa"],
				fieldId: "bsa",
        show: true,
				disabled: true
			},
      {
				columnLabel: this.translocoService.selectTranslate("pain_score", {}, "pharmacy"),
				valueFieldPath: ["pain_score"],
				fieldId: "painScore",
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("esi_score", {}, "pharmacy"),
				valueFieldPath: ["esi_score"],
				fieldId: "esiScore",
				width: "10%",
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("waist", {}, "pharmacy"),
				valueFieldPath: ["waist"],
				fieldId: "waist",
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("head", {}, "pharmacy"),
				valueFieldPath: ["head"],
				fieldId: "head",
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("chest", {}, "pharmacy"),
				valueFieldPath: ["chest"],
				fieldId: "chest",
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("fasting_blood_sugar", {}, "pharmacy"),
				valueFieldPath: ["fasting_blood_sugar"],
				fieldId: "fastingBloodSugar",
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("lmp", {}, "pharmacy"),
				valueFieldPath: null,
				fieldId: "lmp",
				hide: true,
        formatter(rowData, colDef) {
          return rowData?.lmp ? formatDateTime(rowData?.lmp, "YYYY-MM-DD") : null;
        },
			},
			{
				columnLabel: this.translocoService.selectTranslate("Note", {}, "pharmacy"),
				valueFieldPath: ["note"],
				fieldId: "note",
				width: "5%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("updated_by", {}, "opd"),
				valueFieldPath: ["updated_by_name"],
				fieldId: "updated_by_name",
				width: "150px",
				show: true,
				disabled: true
			},
			
		];
	}

  public getVitalSignList(){
    let response = this.opdPharmacyStateService.examinationNoteData;
    this.vitalSignList = response?.vitals || [];
  }

  public openNote(data:any){
    this.isPopoverOpen = true;
  }
}
