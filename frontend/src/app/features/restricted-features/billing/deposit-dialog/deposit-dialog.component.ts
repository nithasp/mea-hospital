import {
	Component,
	TemplateRef,
	ViewChild,
	AfterViewInit,
	ChangeDetectorRef,
	Inject,
	OnInit,
	Output
} from "@angular/core";
import { FormControl, Validators } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef, MatDialog } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, DIALOG_WIDTH, MODAL_WIDTH_SM, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { CancelDepositComponent } from "./cancel-deposit/cancel-deposit.component";
import { getCurrentDateTime, getCurrentDepartment } from "@shared/functions";
import { finalize } from "rxjs";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { DepositPayload, IdepositContent } from "@shared/models/interfaces/http/Ideposit";
import { DepositViewModel } from "@shared/models/view/deposit.view";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { DepositStatusModelEnum } from "@shared/enums/deposit-status.enum";
import { PrintModalComponent } from "@shared/components/feature/print-modal/print-modal.component";
import { LanguageValueEnum } from "@shared/enums/translation-language.enum";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { AppUserViewModel } from "@shared/models/view/app-user.view";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { BillingDataWrapperService } from "@shared/services/local-services/wrapper/billing-data-wrapper.service";

@Component({
	selector: "app-deposit-dialog",
	templateUrl: "./deposit-dialog.component.html",
	styleUrls: ["./deposit-dialog.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "billing" }]
})
export class DepositDialogComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("actionTemplate") actionTemplate: TemplateRef<any>;
	public columns: any[];
	public tableData: IdepositContent[] = [];
	public totalDepositAmount: number;
	public depositData: DepositViewModel;
	public statusId: number;
	public status: string;
	public todayDate = getCurrentDateTime("DD-MM-YYYY HH:mm");
	public department_uuid = getCurrentDepartment();
	public deposit = new FormControl(null, [Validators.required, Validators.min(0), Validators.max(9999999999)]);
	public loading: boolean = false;
	public cancelId: number;
	public depositStatusModelEnum = DepositStatusModelEnum;
	public totalItems: number;
	public pageNumber: number;
	public pageConfig: any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public currentUser: AppUserViewModel;
	public depositAdded: boolean = false;
	public depositCancelled: boolean = false;

	constructor(
		private translocoService: TranslocoService,
		private matDialogRef: MatDialogRef<DepositDialogComponent>,
		private _bilingDataWrapperService: BillingDataWrapperService,
		private sharedWrapperService: SharedWrapperService,
		private _utilityService: UtilityService,
		private dialog: MatDialog,
		private cdr: ChangeDetectorRef,
		private authenticationService: AuthenticationService,
		private opdRequestStateService: OPDRequestStateService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			patient_id: string;
			patient_uuid: string;
			institution_name: string;
			visit_uuid: string;
			department_id: string;
			visit_id: string;
		}
	) {
		super();
	}

	ngOnInit(): void {
		this.getPatientDepositedAmount();
		this.getEnumType();
		this.currentUser = this.authenticationService.currentUser;
	}

	private getEnumType() {
		this.sharedWrapperService
			.getEnumType({ enum_type: EnumTypesApiEnum.DEPOSIT_STATUS })
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					const data = response.filter(item => item.value === this.depositStatusModelEnum.REFUND);
					this.cancelId = data[0].id;
				}
			});
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("deposit_date_time", {}, "billing"),
				valueFieldPath: ["created_date_time"],
				fieldId: "deposit_date_time",
				width: "20%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("deposit_amount", {}, "billing"),
				valueFieldPath: ["deposit_amount"],
				fieldId: "deposit_amount",
				width: "20%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("reference_number", {}, "billing"),
				valueFieldPath: ["reference_number"],
				fieldId: "ref_num",
				width: "30%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("status", {}, "billing"),
				valueFieldPath: ["deposit_status", "name"],
				fieldId: "status",
				width: "20%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "billing"),
				valueFieldPath: ["action"],
				fieldId: "action",
				width: "10%",
				cellTemplate: this.actionTemplate
			}
		];
	}

	public addDeposit() {
		if (this.deposit.invalid) return;

		this.loading = true;
		let payload: DepositPayload = {
			patient_id: this.data.patient_id,
			patient_uuid: this.data.patient_uuid,
			visit_uuid: this.data.visit_uuid,
			department_id: this.data.department_id,
			department_uuid: this.department_uuid,
			visit_id: this.data.visit_id,
			deposit_amount: this.deposit.value
		};
		this._bilingDataWrapperService
			.addDeposit(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.loading = false))
			)
			.subscribe({
				next: res => {
					const msg = this.translocoService.translate("top_up_successfully", {}, "billing");
					this._utilityService.showSnackBarCloseLabel(msg);
					this.getPatientDepositedAmount();
					this.deposit.reset();
					this.depositAdded = true;
				},
				error: err => this._utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public getPatientDepositedAmount() {
		this.loading = true;
		this.pageConfig.patient_id = this.data.patient_id;

		this._bilingDataWrapperService
			.getDepositByPatientId(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.loading = false))
			)
			.subscribe({
				next: (response: DepositViewModel) => {
					this.depositData = response;
					this.tableData = this.depositData.content;
					this.totalDepositAmount = this.depositData.totalCredit;
					this.totalItems = this.depositData.total_elements ?? 0;
					this.opdRequestStateService.setDepositAmount(this.totalDepositAmount);
				},
				error: err => {
					console.error("Error fetching deposit details:", err);
				}
			});
	}

	pageChanged(data: any) {
		this.setFilterPageV2(this.pageConfig, data);
		this.getPatientDepositedAmount();
	}

	public openCancelDeposit(depositStatus: IdepositContent) {
		const statusId = depositStatus.id;
		const status = this.cancelId;
		const referenceNumber = depositStatus.reference_number;

		this.dialog
			.open(CancelDepositComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					statusId: statusId,
					status: status,
					referenceNumber: referenceNumber
				}
			})
			.afterClosed()
      .pipe(this.pickFirstOrUntil())
			.subscribe((response: boolean) => {
				if (response) {
					this.getPatientDepositedAmount();
					this.depositCancelled = true;
				}
			});
	}

	public openDepositReceipt(depositStatus: IdepositContent) {
		this.dialog.open(PrintModalComponent, {
			autoFocus: false,
			width: MODAL_WIDTH_SM,
			data: {
				fetchApi: this.printDepositReceipt,
				showPrintLang: true,
				title: "Deposit receipt Print",
				filters: {
					id: depositStatus.id
				}
			}
		});
	}

	public printDepositReceipt = (filters: { id: number; th_lang?: boolean; lang?: string }) => {
		filters.lang = filters.th_lang ? LanguageValueEnum.THAI : LanguageValueEnum.ENGLISH;
		delete filters.th_lang;
		return this._bilingDataWrapperService.getDepositReceipt(filters);
	};

	public onClose() {
		if (this.depositAdded || this.depositCancelled) {
			this.matDialogRef.close(true);
		} else {
			this.matDialogRef.close(false);
		}
	}
}
