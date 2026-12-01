import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { MatSnackBarModule } from "@angular/material/snack-bar";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";

import { SnackbarComponent } from "./snackbar.component";

@NgModule({
	declarations: [SnackbarComponent],
	imports: [CommonModule, MatSnackBarModule, IconComponent, ButtonComponent],
	exports: [SnackbarComponent]
})
export class SnackbarModule {}
