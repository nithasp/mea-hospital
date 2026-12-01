import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { ChangeDetectorRef, Component } from '@angular/core';
import { BaseComponent } from '@shared/components/base/base.component';
import { DEFAULT_PAGE_SIZE } from '@shared/constants/utility';
import { ICommonFiltersV2 } from '@shared/models/interfaces/base/IFiltersV2';
import { IMainMenu } from '@shared/models/interfaces/base/IMenu';
import { IBedFilters } from '@shared/models/interfaces/filters/IBedFilters';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { WardSetupWrapperService } from "@shared/services/local-services/wrapper/ward-setup-wrapper.service";

@Component({
  selector: 'app-bed-list-sidebar',
  templateUrl: './bed-list-sidebar.component.html',
  styleUrls: ['./bed-list-sidebar.component.scss'],
})
export class BedListSidebarComponent extends BaseComponent {

	updatingMenu = false;
	public currentURL: string;
	data: any[];
	pageConfig: ICommonFiltersV2 = {
    page_no: 1,
    page_size: 100
  };
  public bedPageConfig: any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
  selectedWardName: string = "";
  public navigationMenu: IMainMenu[] = [];
  constructor(
    private wardSetupWrapperService: WardSetupWrapperService,
		private utilityService: UtilityService,
    private _changeDetectorRef: ChangeDetectorRef
  ){
    super();
    this.getWardList()
  }

  getWardList(){
    this.wardSetupWrapperService
      .getAllWardsList(this.pageConfig)
      .pipe(
        this.pickFirstOrUntil()
      )
      .subscribe({
        next: response => {

          this.data = response?.content ?? [];
          console.log(this.data, "data");
          if(this.data.length){
            this.navigationMenu = this.data.map((wardData)=> {
              return { label: wardData.ward_name, link: wardData.ward_name, key: "", hasSubMenu: false, subMenus: []}
            });
            this.selectedWardName = this.data[0].ward_name;
            this.wardSetupWrapperService.selectedWardSubject$.next({id: this.data[0].id, name: this.data[0].ward_name});
            this._changeDetectorRef.detectChanges();
          }
        },
        error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
      });
  }

  dropSidebarMenu(event: CdkDragDrop<string[]>) {
		moveItemInArray(this.navigationMenu, event.previousIndex, event.currentIndex);
	}

  onChangeWardSelection(selectedWardData: any){
    this.selectedWardName = selectedWardData.label;
    let selectedWard = this.data.find((wardData) => wardData.ward_name === this.selectedWardName);
    this.wardSetupWrapperService.selectedWardSubject$.next({id: selectedWard.id, name: selectedWard.ward_name});
    this._changeDetectorRef.detectChanges();
  }
}
