import { CommonModule } from "@angular/common";
import {
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	Component,
	Inject,
	OnInit,
	signal,
	TemplateRef,
	ViewChild,
	WritableSignal
} from "@angular/core";
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from "@angular/material/dialog";
import { MatMenuModule } from "@angular/material/menu";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { HeaderComponent } from "@layout/header/header.component";
import { BaseComponent } from "@shared/components/base/base.component";
import { NotePopoverComponent } from "@shared/components/feature/note-popover/note-popover.component";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { MODAL_WIDTH_SM, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { LanguageValueEnum, TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { IBillingItemViewModel, IPlanColumnViewModel } from "@shared/models/view/billing-payment.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { OpdBillingHttpService } from "@shared/services/local-services/http/opd-billing-http.service";
import { BillingDataWrapperService } from "@shared/services/local-services/wrapper/billing-data-wrapper.service";
import { OpdBillingWrapperService } from "@shared/services/local-services/wrapper/opd-billing-wrapper.service";
import { ButtonComponent } from "@ui/button/button.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { FlagComponent } from "@ui/flag/flag.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { ITableCellTemplate, ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { finalize, tap } from "rxjs";
import { MedicalInvoiceFormDialogHelper } from "./medical-invoice-form-dialog-helper";
import { PricePipe } from "@shared/pipes/format-price.pipe";
import { FormGroup } from "@angular/forms";
import {
	BillingInvoiceManagementCustomInvoiceForm,
	IIncomeTypeForm
} from "@shared/models/forms/billing-invoice-management-custom-invoice.form";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";
import { MatTableModule } from "@angular/material/table";
import { PersonComponent } from "@shared/components/wrapper/person/person.component";
import { IMedicalInvoiceFormDialogInput } from "./medical-invoice-form-dialog-input";
import {
	LanguagePrintModelComponent,
	LanguagePrintModelComponentInput
} from "@shared/components/feature/language-print-model/language-print-model.component";
import { BillingInvoiceManagementWrapperService } from "@shared/services/local-services/wrapper/billing-invoice-management-wrapper.service";
import { BillingInvoiceManagementHttpService } from "@shared/services/local-services/http/billing-invoice-management-http.service";

@Component({
	selector: "app-medical-invoice-form-dialog",
	templateUrl: "./medical-invoice-form-dialog.component.html",
	styleUrls: ["./medical-invoice-form-dialog.component.scss"],
	standalone: true,
	imports: [
		CommonModule,
		TranslocoModule,
		DialogComponent,
		ButtonComponent,
		FlagComponent,
		InputCheckboxComponent,
		IconComponent,
		GenericTableModule,
		InputTextComponent,
		NotePopoverComponent,
		InputDateComponent,
		UpdateAtInfoV2Component,
		MatMenuModule,
		LoaderContentComponent,
		TextBadgeComponent,
		MatTableModule,
		PricePipe,
		PersonComponent
	],
	providers: [
		{ provide: TRANSLOCO_SCOPE, useValue: "billing" },
		HeaderComponent,
		{
			provide: BillingDataWrapperService,
			useClass: OpdBillingWrapperService
		},
		OpdBillingHttpService,
		MedicalInvoiceFormDialogHelper,
		PricePipe,
		BillingInvoiceManagementWrapperService,
		BillingInvoiceManagementHttpService
	],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class MedicalInvoiceFormDialogComponent extends BaseComponent implements OnInit {
	@ViewChild("planAndReimbursableHeaderTemplate") private _planAndReimbursableHeaderTemplate: TemplateRef<any>;

	protected selectedLanguage: WritableSignal<string> = signal(
		this._translocoService.getActiveLang() === TranslationLanguageEnum.ENGLISH ? "English (UK)" : "Thai"
	);
	protected billingInvoiceManagementCustomInvoiceForm: FormGroup<BillingInvoiceManagementCustomInvoiceForm> =
		new FormGroup(new BillingInvoiceManagementCustomInvoiceForm());
	protected isLoading: WritableSignal<boolean> = signal(true);
	protected isUpdatingLanguage: WritableSignal<boolean> = signal(false);
	protected customTopHeaderRowColumns: WritableSignal<Array<string>> = signal([]);
	protected customBottomRowPlanColumns: WritableSignal<Array<string>> = signal([]);
	protected incomeTypeTableColumns: WritableSignal<Array<ITableColumn<FormGroup<IIncomeTypeForm>>>> = signal([]);
	protected incomeTypeDetailTableColumns: WritableSignal<Array<ITableColumn<IBillingItemViewModel>>> = signal([]);
	protected cellTemplate: ITableCellTemplate = {};
	protected headerTemplate: ITableCellTemplate = {};
	protected isViewMode: WritableSignal<boolean> = signal(false);

	protected readonly TranslationLanguageEnum = TranslationLanguageEnum;

	private readonly _defaultCustomBottomRowPlanColumns: Array<string> = ["footer-total"];

	constructor(
		@Inject(MAT_DIALOG_DATA) protected data: IMedicalInvoiceFormDialogInput,
		private _matDialogRef: MatDialogRef<MedicalInvoiceFormDialogComponent, boolean | undefined>,
		private _translocoService: TranslocoService,
		private _headerComponent: HeaderComponent,
		private _utilityService: UtilityService,
		private _bilingDataWrapperService: BillingDataWrapperService,
		private _medicalInvoiceFormDialogHelper: MedicalInvoiceFormDialogHelper,
		private _matDialog: MatDialog,
		private _billingInvoiceManagementWrapperService: BillingInvoiceManagementWrapperService
	) {
		super();

		this.isViewMode.set(data.isViewMode);

		this._translocoService.langChanges$
			.pipe(
				this.pickUntil(),
				tap(() => {
					this.isUpdatingLanguage.set(false);
				})
			)
			.subscribe();
	}

	ngOnInit() {}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this._getInitialData();
		}, TABLE_LOAD_DELAY);
	}

	protected onPrint(): void {
		const dialog = this._matDialog.open<LanguagePrintModelComponent, LanguagePrintModelComponentInput, void>(
			LanguagePrintModelComponent,
			{
				autoFocus: false,
				width: MODAL_WIDTH_SM,
				data: {
					title: this._translocoService.translate("receipt_print", {}, "billing"),
					fetchApi: (filters: { id: number; language: number; languageName: LanguageValueEnum }) => {
						return this._billingInvoiceManagementWrapperService.printReceipt(
							13,
							filters.languageName === LanguageValueEnum.THAI,
							"Copy"
						);
					},
					defaultLanguage: LanguageValueEnum.THAI,
					filters: {
						id: 0
					}
				}
			}
		);

		dialog
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe(() => {});
	}

	protected onEdit(): void {
		this.isViewMode.set(!this.isViewMode());
	}

	protected onClose(value?: boolean): void {
		this._matDialogRef.close(value);
	}

	protected languageSelectionChanged(event: MouseEvent, lang: TranslationLanguageEnum) {
		this._headerComponent.onLangChange(event, lang);
		this.selectedLanguage.set(lang === TranslationLanguageEnum.ENGLISH ? "English (UK)" : "ภาษาไทย");
    this.isUpdatingLanguage.set(true);

	}

	private _getInitialData(): void {
		this.isLoading.set(true);

		this._bilingDataWrapperService
			.getBillingPaymentAllTransactions(Number(702))
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading.set(false);
				})
			)
			.subscribe({
				next: res => {
					this.billingInvoiceManagementCustomInvoiceForm = new FormGroup(
						BillingInvoiceManagementCustomInvoiceForm.mapFromViewModel(res)
					);

					this._mapCustomRow(res.planColumnList);
					this._setTableConfig(res.planColumnList);
					this._setHeaderTemplate(res.planColumnList);
				},
				error: err => {
					return this._utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	private _mapCustomRow(planColumns: Array<IPlanColumnViewModel>): void {
		const customTopHeaderRowColumns = [];
		const customBottomRowPlanColumns = [];

		for (const planColumn of planColumns) {
			customTopHeaderRowColumns.push(`header-${planColumn.planName}`);
			customBottomRowPlanColumns.push(`footer-${planColumn.planName}`);
		}

		this.customTopHeaderRowColumns.set(customTopHeaderRowColumns);
		this.customBottomRowPlanColumns.set([...this._defaultCustomBottomRowPlanColumns, ...customBottomRowPlanColumns]);
	}

	private _setTableConfig(planColumns: Array<IPlanColumnViewModel>): void {
		this.incomeTypeTableColumns.set(this._medicalInvoiceFormDialogHelper.getTableColumnHeaders(planColumns));
		this.incomeTypeDetailTableColumns.set(this._medicalInvoiceFormDialogHelper.getIncomeTypeDetailTableColumnHeaders());
	}

	private _setHeaderTemplate(planColumns: Array<IPlanColumnViewModel>): void {
		for (const plan of planColumns) {
			this.headerTemplate[plan.planName] = this._planAndReimbursableHeaderTemplate;
		}
	}
}
