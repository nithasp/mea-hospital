import { Observable, take } from "rxjs";

import { Component, Inject, Input, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { FormControl } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from "@angular/material/dialog";
import { TranslocoService } from "@jsverse/transloco";
import { PrintModalComponent } from "@shared/components/feature/print-modal/print-modal.component";
import { MODAL_WIDTH_SM, TAB_LOAD_DELAY } from "@shared/constants/utility";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { ITab } from "@ui/tabs/tab/tab.interfaces";
import { PatientOrderWrapperService } from "@shared/services/local-services/wrapper/patient-order-wrapper.service";

@Component({
	selector: "app-drug-due-dailog",
	templateUrl: "./drug-due-dailog.component.html",
	styleUrls: ["./drug-due-dailog.component.scss"]
})
export class DrugDueDailogComponent implements OnInit {
	@ViewChild("psychotropicTemplate") psychotropicTemplate: TemplateRef<any>;
	@ViewChild("narcoticTemplate") narcoticTemplate: TemplateRef<any>;

	public drugControlTab: ITab[];
	public dailogTitle$: Observable<string | null>;
	public psychotropicPatientInfoData: VisitViewModel;
	public mediacationRowData: any;
	public psychDoctorSignatureControl: FormControl;
	public narcDoctorSignatureControl: FormControl;
	public defaultTitle: string = "";
	@Input() title: string = "";
	public module: string;
	public isEdit: boolean = false;
  public showPrintLang: boolean = true;
	constructor(
		private matDialogRef: MatDialogRef<DrugDueDailogComponent>,
		private translocoService: TranslocoService,
		public matDialog: MatDialog,
		@Inject(MAT_DIALOG_DATA) public data: any,
    private patientOrderWrapperService: PatientOrderWrapperService,
	) {}
	ngOnInit(): void {
		this.psychotropicPatientInfoData = this.data?.medicationFormData;
		this.mediacationRowData = this.data?.medicationRowData;
		this.defaultTitle = this.data?.drugConsentTitle.psychotropic;
		if(this.data?.psychotropicAlert) {
			this.defaultTitle = this.data?.drugConsentTitle.psychotropic;
		} else{
			this.defaultTitle = this.data?.drugConsentTitle.narcotic;
		}		
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.drugControlTab = [
				{
					id: "psychotropic",
					label$: this.translocoService.selectTranslate("psychotropic", {}, "opd"),
					contentTemplate: this.psychotropicTemplate
				},
				{
					id: "narcotic",
					label$: this.translocoService.selectTranslate("narcotic", {}, "opd"),
					contentTemplate: this.narcoticTemplate
				}
			];
		}, TAB_LOAD_DELAY);
	}

  setConsentFormValue() {
    this.psychDoctorSignatureControl = new FormControl();
    this.narcDoctorSignatureControl = new FormControl();
    
    this.psychDoctorSignatureControl.setValue(this.data.medicationRowData[0].psychotropic_consent ?? "N");
    this.narcDoctorSignatureControl.setValue(this.data.medicationRowData[0].narcotic_consent ?? "N");

    if(this.data?.psychotropicAlert) {
      this.module = "psychotropic_substance";
    } else {
      this.module = "narcotic_drug";
    }
  }

	public saveDrugType() {
		this.matDialogRef.close("closed");
	}

	public onTabChange(selectedTab: string | number) {
		this.dailogTitle$ =
			selectedTab === 0 ? this.data?.drugConsentTitle.psychotropic : this.data?.drugConsentTitle.narcotic;
		selectedTab === 0 ? (this.module = "psychotropic_substance") : (this.module = "narcotic_drug");
	}

	onSubmitPsychotropicAndNarcotic() {
    this.matDialogRef.close({
      psychotropicAlert: this.data.psychotropicAlert,
      narcoticAlert: this.data.narcoticAlert,
      psychConsent: this.psychDoctorSignatureControl.value,
      narcConsent: this.narcDoctorSignatureControl.value,
    });
	}

	onConsentPrint() {
		const drugDialog = this.matDialog.open(PrintModalComponent, {
			autoFocus: false,
			width: MODAL_WIDTH_SM,
			data: {
				fetchApi: this.getDrugConsentPDF,
				module: this.module,
        showPrintLang: this.showPrintLang,
				filters: {
					visit_uuid: this.psychotropicPatientInfoData.visitIdUlid,
					order_no: this.mediacationRowData[0].order_id,
					item_id:
						this.module === "narcotic_drug"
							? this.mediacationRowData[0].order_item_id
							: (this.mediacationRowData[0].medication_item_id as string)
				}
			}
		});

		drugDialog
			.afterOpened()
			.pipe()
			.subscribe(res => drugDialog.componentInstance.previewSelectedPDF());

		drugDialog
			.afterClosed()
			.pipe()
			.subscribe(res => {});
	}

	public getDrugConsentPDF = (
		filters: { visit_uuid: string; order_no: number; item_id: string | [string] },
		module: any
	) => {
		return this.patientOrderWrapperService.getDrugConsentPDFReport(filters, module);
	};
}
