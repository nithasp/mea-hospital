import { AfterViewInit, ChangeDetectorRef, Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { PageEvent } from '@angular/material/paginator';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { DEFAULT_PAGE_SIZE, MODAL_HEIGHT_LG, MODAL_WIDTH, TABLE_LOAD_DELAY } from '@shared/constants/utility';
import { ICommonFiltersV2 } from '@shared/models/interfaces/base/IFiltersV2';
import { IFilterConfig, IFilterData } from '@shared/models/interfaces/computed/IFilter';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { StatusEnum } from '@ui/shared-resources/enum/status.enum';
import { ITableColumn } from '@ui/tables/generic-table/model/generic-table.model';
import { ContactPersonComponent } from '../contact-person/contact-person.component';
import { MatMenuModule } from '@angular/material/menu';
import { CardComponent } from "@ui/cards/card/card.component";
import { BlockInfoComponent } from '@ui/blocks/block-info/block-info.component';
import { ButtonComponent } from '@ui/button/button.component';
import { ChipComponent } from '@ui/chips/chip/chip.component';
import { IconComponent } from '@ui/icon/icon.component';
import { GenericTableModule } from '@ui/tables/generic-table/generic-table.module';
import { CommonModule, TitleCasePipe } from '@angular/common';
import { HeaderModule } from '@layout/header/header.module';
import { PageLayoutsModule } from '@layout/page-layouts/page-layouts.module';
import { PageModule } from '@layout/page/page.module';
import { BreadcrumbV2Component } from '@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component';
import { ErrorHandlerComponent } from '@shared/components/wrapper/error-handler/error-handler.component';
import { FileUploadV2Component } from '@shared/components/wrapper/file-upload v2/file-upload-v2.component';
import { FileUploadGalleryComponent } from '@shared/components/wrapper/file-upload-gallery/file-upload-gallery.component';
import { FiltersComboComponent } from '@shared/components/wrapper/filters-combo/filters-combo.component';
import { InnerSideMenuComponent } from '@shared/components/wrapper/inner-side-menu/inner-side-menu.component';
import { PageFiltersComponent } from '@shared/components/wrapper/page-filters/page-filters.component';
import { CardInnerComponent } from '@ui/cards/card-inner/card-inner.component';
import { InputChipsComponent } from '@ui/chips/input-chips/input-chips.component';
import { InputDateComponent } from '@ui/controls/input-date/input-date.component';
import { InputSlideToggleComponent } from '@ui/controls/input-slide-toggle/input-slide-toggle.component';
import { InputTextComponent } from '@ui/controls/input-text/input-text.component';
import { InputTextareaComponent } from '@ui/controls/input-textarea/input-textarea.component';
import { SelectComponent } from '@ui/controls/select/select.component';
import { DialogComponent } from '@ui/dialogs/dialog/dialog.component';
import { PopoverModule } from '@ui/popover/popover.module';
import { TabLinksModule } from '@ui/tabs/tab-links/tab-links.module';
import { TextBadgeComponent } from '@ui/text/text-badge/text-badge.component';
import { TextInfoComponent } from '@ui/text/text-info/text-info.component';
import { IInventoryMasterVendorFilters } from '@shared/models/interfaces/filters/IInventoryMasterVendorFilters';
import { InventoryMasterSupplierManagementWrapperServices } from '@shared/services/local-services/wrapper/inventory-master-supplier-management-wrapper.service';
import { InventoryMasterContactPersonViewModel } from '@shared/models/view/inventory-master-contact-person.view';
import { finalize } from 'rxjs';
import { ChipStatusComponent } from '@ui/chips/chip-status/chip-status.component';
import { AvatarComponent } from "@ui/avatar/avatar.component";
import { DeleteDialogWrapperComponent } from '@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component';
import { SharedWrapperService } from '@shared/services/global-services/wrapper/shared-wrapper.service';

@Component({
	standalone: true,
	imports:[
		CommonModule,
		PageLayoutsModule,
		HeaderModule,
		BreadcrumbV2Component,
		PageModule,
		TabLinksModule,
		InnerSideMenuComponent,
		TranslocoModule,
		ErrorHandlerComponent,
		PageFiltersComponent,
		FiltersComboComponent,
		InputSlideToggleComponent,
		TitleCasePipe,
		SelectComponent,
		TextInfoComponent,
		InputChipsComponent,
		PopoverModule,
		CardInnerComponent,
		InputDateComponent,
		InputTextareaComponent,
		InputTextComponent,
		FileUploadGalleryComponent,
		FileUploadV2Component,
		TextBadgeComponent,
		DialogComponent,
		ChipComponent,
		GenericTableModule,
		BlockInfoComponent,
		ButtonComponent,
		IconComponent,
		MatMenuModule,
		CardComponent,
    ChipStatusComponent,
    AvatarComponent,
    RouterLink
	],
  selector: 'app-contact-person-list',
  templateUrl: './contact-person-list.component.html',
  styleUrls: ['./contact-person-list.component.scss'],
})
export class ContactPersonListComponent extends BaseComponent implements AfterViewInit, OnInit {

  public  pageConfig: IInventoryMasterVendorFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};

  //public contactList: InventoryMasterContactPersonViewModel[] = [];
  public contactList: Array<InventoryMasterContactPersonViewModel> = [];

  public filterConfigSearch: Array<IFilterConfig> = [];
  public columns: ITableColumn<InventoryMasterContactPersonViewModel>[] = [];
	public totalItems: number = 0;
	public isLoading: boolean = false;
  public statusEnum = StatusEnum;
  public commonId: number;

  @ViewChild("status") statusTemplate!: TemplateRef<any>;
  @ViewChild("startDateTemplate") startDateTemplate!: TemplateRef<any>;
  @ViewChild("action") actionTemplate!: TemplateRef<any>;
  @ViewChild("is_pinned") pinnedTemplate!: TemplateRef<any>;
  @ViewChild("profile_image") profilePicTemplate!: TemplateRef<any>;

  constructor(		
		private translocoService: TranslocoService,
		private cdr: ChangeDetectorRef,
		private utilityService: UtilityService,
		private sharedWrapperService: SharedWrapperService,
		private router: Router,
    private activatedRoute: ActivatedRoute,
    private matDialog: MatDialog,
    private inventoryMasterSupplierManagementWrapperServices: InventoryMasterSupplierManagementWrapperServices
	) {
      super();
	}
  ngOnInit(): void {

    this.commonId = this.activatedRoute.snapshot.params['vendorID'] || this.activatedRoute.snapshot.params['supplierID'];   
    if(this.activatedRoute.snapshot.params['vendorID']){
      this.pageConfig.vendor_id = Number(this.commonId);    
    }else{
      delete this.pageConfig.vendor_id;
    }
    if(this.activatedRoute.snapshot.params['supplierID']){
      this.pageConfig.supplier_id = Number(this.commonId);      
    }else{
      delete this.pageConfig.supplier_id;
    }   
    this.loadContactPersonList();
  }

  ngAfterViewInit(): void {
		setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

  get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

  public statusColor: Map<string, StatusEnum> = new Map(
		Object.entries({
			Active: StatusEnum.success
		})
	);

	onAddNew() {
		const dialogRef = this.matDialog.open(ContactPersonComponent, {
			autoFocus: false,
			width: MODAL_WIDTH,
			//height:MODAL_HEIGHT_LG,
			data: {
				isMode: 'create',
				rowData: null,
				vendor_id: this.pageConfig.vendor_id as number ?? null,
				supplier_id:this.pageConfig.supplier_id as number ?? null
			}
		});
		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: data => {
					if (data) {
						this.loadContactPersonList();
					}
				}
			});
	}

	onViewAndEdit(data: any, type: string) {
		const dialogRef = this.matDialog.open(ContactPersonComponent, {
			autoFocus: false,
			width: MODAL_WIDTH,
			data: {
				isMode: type,
				rowData: data,
				vendor_id: this.pageConfig.vendor_id ?? null,
				supplier_id:this.pageConfig.supplier_id ?? null
			}
		});
		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: data => {
					if (data) {
						this.loadContactPersonList();
					}
				}
			});
	}

	openDeleteModal(row:any) {
		this.matDialog
			.open(DeleteDialogWrapperComponent, {
				autoFocus: false,
				width: "400px",
				data: {
					description: this.translocoService.selectTranslate(
						"delete_person_name",
						{ name: row?.person_name + ' ' + row?.person_id },
						"inventoryMasterSupplier"
					),
					title: this.translocoService.selectTranslate("Delete", {}, "shared"),
					deleteActionCallback: () => this.inventoryMasterSupplierManagementWrapperServices
					.deleteContactPerson(row?.id),
					//successMsg: this.translocoService.translate("successfully", {}, "")
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: boolean) => {
					if (response) {
						const successMsg = this.translocoService.translate("Deleted Successfully", {}, "inventoryMasterSupplier")
						this.utilityService.showSnackBarCloseLabel(response.toString()); 
						this.loadContactPersonList();
					}
				}
			});
	}

  public setTableConfig() :void {
		this.columns = [
      {
				columnLabel: this.translocoService.selectTranslate("pin", {}, "inventoryMasterSupplier"),
				valueFieldPath: ["is_pinned"],
				fieldId: "is_pinned",
				width: "80px",
        cellTemplate: this.pinnedTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("person_id", {}, "inventoryMasterSupplier"),
				valueFieldPath: ["person_id"],
				fieldId: "person_id",
				width: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("picture", {}, "inventoryMasterSupplier"),
				valueFieldPath: ["profile_image"],
				fieldId: "profile_image",
				width: "125px",
        cellTemplate: this.profilePicTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("person_name", {}, "inventoryMasterSupplier"),
				valueFieldPath: ["person_name"],
				fieldId: "person_name",
				width: "125px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("designation", {}, "inventoryMasterSupplier"),
				valueFieldPath: ["designation"],
				fieldId: "designation",
				width: "100px"
			},		
			{
				columnLabel: this.translocoService.selectTranslate("phone_type", {}, "inventoryMasterSupplier"),
				valueFieldPath: null,
				fieldId: "phone_type",
				width: "105px",
				formatter: (rowData: any, colDef?: any) => {
					
					let primaryNumber = '';
					rowData?.contact_info.forEach((ele:any) => {
						if(ele?.primary_contact_info === 1){
							return primaryNumber = ele.phone_type?.name;
						}
						else{
							return
						}
					});
					return primaryNumber;
				}
			},		
			{
				columnLabel: this.translocoService.selectTranslate("mobile_phone", {}, "inventoryMasterSupplier"),
				valueFieldPath: null,
				fieldId: "mobile_phone",
				width: "100px",
				formatter: (rowData: any, colDef?: any) => {
					
					let primaryNumber = '';
					rowData?.contact_info.forEach((ele:any) => {
						if(ele?.primary_contact_info === 1){
							return primaryNumber = ele.phone_number ;
						}
					});
					return primaryNumber;
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("start_date", {}, "inventoryMasterSupplier"),
				valueFieldPath: null,
				fieldId: "start_date",
				width: "100px",
				cellTemplate:this.startDateTemplate
			},  
      {
        columnLabel: this.translocoService.selectTranslate("status", {}, "inventoryMasterSupplier"),
        valueFieldPath: null,
        fieldId: "status",
        width: "80px",
        cellTemplate: this.statusTemplate
    },   
    {
        columnLabel: this.translocoService.selectTranslate("action", {}, "inventoryMasterSupplier"),
        valueFieldPath: null,
        fieldId: "action",
        width: "80px",
        cellTemplate: this.actionTemplate
    }
		];
	}

  public  pageChanged(data: PageEvent): void {
		this.setFilterPageV2(this.pageConfig, data);
    this.loadContactPersonList();
	}

  pinContactPerson(contactPerson: InventoryMasterContactPersonViewModel){
    let updatePinId = contactPerson?.id;
    let transkey= contactPerson?.is_pinned ? 'contact_person_unpinned_successfully' : 'contact_person_pinned_successfully';

	let payload: { id?: number, supplier_id?: number, vendor_id?: number } = {};
	contactPerson?.is_pinned === 0 ? payload.id = updatePinId : null;
	this.activatedRoute.snapshot.params['vendorID'] ? payload.vendor_id = this.commonId : payload.supplier_id = this.commonId ;

    this.inventoryMasterSupplierManagementWrapperServices
    .savePinedContactPerson(payload).subscribe({
      next: (response) => {            
          const message = this.translocoService.translate(transkey, {}, "inventoryMasterSupplier");
          this.utilityService.showSnackBarCloseLabel(message);
          this.loadContactPersonList();
      },
      error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
  });
  }

  public loadContactPersonList(){
    this.isLoading = true;
		const filters = {
			...this.pageConfig		
		};
    this.inventoryMasterSupplierManagementWrapperServices
      .getContactPersonList(filters)
      .pipe(
        this.pickFirstOrUntil(),
        finalize(() => (this.isLoading = false))
      )
      .subscribe({
        next: response => {          
          this.contactList = response.content ?? [];     
          this.totalItems = response.total_elements ?? 0;       
        },
        error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)         
      });     
  }

}
