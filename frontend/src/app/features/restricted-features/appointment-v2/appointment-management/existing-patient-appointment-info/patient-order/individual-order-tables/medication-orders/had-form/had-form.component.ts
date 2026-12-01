import { CommonModule } from "@angular/common";
import { AfterViewInit, Component, Inject } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from "@angular/material/dialog";
import { TranslocoService, TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { CommonPatientInfoComponent } from "@shared/components/feature/common-patient-info/common-patient-info.component";
import { MedicationInfoBlockComponent } from "@shared/components/feature/medication-info-block/medication-info-block.component";
import { PrintModalComponent } from "@shared/components/feature/print-modal/print-modal.component";
import { MODAL_WIDTH_SM, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { PatientOrderWrapperService } from "@shared/services/local-services/wrapper/patient-order-wrapper.service";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { IconComponent } from "@ui/icon/icon.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";

@Component({
	selector: "app-had-form",
	templateUrl: "./had-form.component.html",
	styleUrls: ["./had-form.component.scss"],
	standalone: true,
	imports: [
		CommonModule,
		InputTextComponent,
		GenericTableModule,
		BlockInfoComponent,
		IconComponent,
    ButtonComponent,
		MedicationInfoBlockComponent,
		CommonPatientInfoComponent,
    DialogComponent
	],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class HadFormComponent extends BaseComponent implements AfterViewInit {
	constructor(
		private matDialogRef: MatDialogRef<HadFormComponent>,
		@Inject(MAT_DIALOG_DATA) public data: any,
		public matDialog: MatDialog,
		private translocoService: TranslocoService,
		private patientOrderWrapperService: PatientOrderWrapperService
	) {
    super()
  }

	public followTableColumn: any[] = [];
	public HADTableColumn: any[] = [];
	ngAfterViewInit() {
		setTimeout(() => {
			this.setFollowTableConfig();
			this.setHadTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	private setFollowTableConfig() {
		this.followTableColumn = [
			{
				columnLabel: this.translocoService.selectTranslate("pharmacokinetics", {}, "opd"),
				valueFieldPath: ["pharmacokinetics"],
				fieldId: "pharmacokinetics",
				width: "33%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("had_dosage", {}, "opd"),
				valueFieldPath: ["had_dosage_description"],
				fieldId: "had_dosage_description",
				width: "33%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("message_to_notify_ordering_person", {}, "opd"),
				valueFieldPath: ["notify_ordering_person"],
				fieldId: "notify_ordering_person",
				width: "33%"
			}
		];
	}

	private setHadTableConfig() {
		this.HADTableColumn = [
			{
				columnLabel: this.translocoService.selectTranslate("time", {}, "opd"),
				valueFieldPath: ["time"],
				fieldId: "time"
			},
			{
				columnLabel: this.translocoService.selectTranslate("pulse_per_min", {}, "opd"),
				valueFieldPath: ["pulse_per_min"],
				fieldId: "pulse_per_min"
			},
			{
				columnLabel: this.translocoService.selectTranslate("pr_per_min", {}, "opd"),
				valueFieldPath: ["pr_per_min"],
				fieldId: "pr_per_min"
			},
			{
				columnLabel: this.translocoService.selectTranslate("bp_mm_gh", {}, "opd"),
				valueFieldPath: ["bp_mm_gh"],
				fieldId: "bp_mm_gh"
			},
			{
				columnLabel: this.translocoService.selectTranslate("details", {}, "opd"),
				valueFieldPath: ["details"],
				fieldId: "details"
			},
			{
				columnLabel: this.translocoService.selectTranslate("assigned_nurse", {}, "opd"),
				valueFieldPath: ["assigned_nurse"],
				fieldId: "assigned_nurse"
			}
		];
	}

	openPrintModal() {
		const hadFormDeatils = this.data.rowData[0];
		const prescriptionDetails = hadFormDeatils.prescription_item[0];
		const drugDialog = this.matDialog.open(PrintModalComponent, {
			autoFocus: false,
			width: MODAL_WIDTH_SM,
			data: {
				fetchApi: this.getHadForm,
				filters: {
					visit_uuid: this.data.patientInfo.visitIdUlid,
					patient_uuid: this.data.patientInfo.patientIdUlid,
					item_id: hadFormDeatils.medication_item_id,
					medication_name: hadFormDeatils.medication_item_name,
					prescription_template: this.formatprescriptionDetails(prescriptionDetails),
					quantity: prescriptionDetails.prescription_quantity
				}
			}
		});

		drugDialog
			.afterOpened()
			.pipe(this.pickFirstOrUntil())
			.subscribe(res => drugDialog.componentInstance.previewSelectedPDF());

		drugDialog
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe(res => {});
	}

	public getHadForm = (filters: {
		visit_uuid: string;
		patient_uuid: string;
		medication_name: string;
		prescription_template: string;
		quantity: string;
		item_id: string | [string];
	}) => {
		return this.patientOrderWrapperService.getHadPDFReport(filters);
	};
	formatprescriptionDetails(data: any) {
		const frequency_name = data.frequency_name ? data.frequency_name : null;
		const prescription_quantity =
			data.prescription_quantity && data.prescription_unit_name
				? `${data.prescription_quantity} ${data.prescription_unit_name}`
				: null;
		const route_action_name = data.route_action_name ? data.route_action_name : null;
		const intake_options =
			data.intake_id_name && data.intake_options_name.length
				? `${data.intake_id_name}${":"} ${data.intake_options_name.join(", ")} `
				: null;

		return `${route_action_name} ${prescription_quantity} ${frequency_name} ${intake_options}`;
	}
}
