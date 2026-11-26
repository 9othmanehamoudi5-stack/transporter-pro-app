import os
import shutil
import zipfile

src_build = r"c:\Users\Lenovo\.gemini\antigravity\scratch\Transporter-Pro\app\frontend\build"
dest_folder = r"C:\Users\Lenovo\Desktop\dossier de MON SAAS\DOSSIER_POUR_NETLIFY_DROP"
dest_zip = r"C:\Users\Lenovo\Desktop\dossier de MON SAAS\NETLIFY_DEPLOY.zip"
code_app_dir = r"C:\Users\Lenovo\Desktop\dossier de MON SAAS\code de l'app"

# 1. Add _redirects to build and public
redirects_content = "/*    /index.html   200\n"
public_dir = r"c:\Users\Lenovo\.gemini\antigravity\scratch\Transporter-Pro\app\frontend\public"
with open(os.path.join(public_dir, "_redirects"), "w", encoding="utf-8") as f:
    f.write(redirects_content)
with open(os.path.join(src_build, "_redirects"), "w", encoding="utf-8") as f:
    f.write(redirects_content)

print("[1] _redirects written to public and build directories.")

# 2. Copy build folder to DOSSIER_POUR_NETLIFY_DROP
if os.path.exists(dest_folder):
    shutil.rmtree(dest_folder)
shutil.copytree(src_build, dest_folder)
print(f"[2] Copied fresh build to {dest_folder}")

# 3. Create zip of DOSSIER_POUR_NETLIFY_DROP
if os.path.exists(dest_zip):
    os.remove(dest_zip)

with zipfile.ZipFile(dest_zip, 'w', zipfile.ZIP_DEFLATED) as zipf:
    for root, dirs, files in os.walk(dest_folder):
        for file in files:
            file_path = os.path.join(root, file)
            arcname = os.path.relpath(file_path, dest_folder)
            zipf.write(file_path, arcname)

print(f"[3] Created zip {dest_zip} (size: {os.path.getsize(dest_zip)} bytes)")

# 4. Sync modified source files to code de l'app
src_frontend = r"c:\Users\Lenovo\.gemini\antigravity\scratch\Transporter-Pro\app\frontend\src"

files_to_sync = [
    (r"pages\SettingsPage.jsx", r"frontend\src\pages\SettingsPage.jsx"),
    (r"pages\AdminDashboard.jsx", r"frontend\src\pages\AdminDashboard.jsx"),
    (r"components\admin\RevenueAnalyticsModal.jsx", r"frontend\src\components\admin\RevenueAnalyticsModal.jsx"),
]

for rel_src, rel_dest in files_to_sync:
    full_src = os.path.join(src_frontend, rel_src)
    full_dest = os.path.join(code_app_dir, rel_dest)
    if os.path.exists(full_dest):
        os.makedirs(os.path.dirname(full_dest), exist_ok=True)
        shutil.copy2(full_src, full_dest)
        print(f"[4] Synced {rel_src} to {full_dest}")
    else:
        # Check without frontend prefix
        alt_dest = os.path.join(code_app_dir, "src", rel_src)
        if os.path.exists(os.path.dirname(alt_dest)):
            shutil.copy2(full_src, alt_dest)
            print(f"[4] Synced {rel_src} to {alt_dest}")
        else:
            # Create path if needed
            os.makedirs(os.path.dirname(full_dest), exist_ok=True)
            shutil.copy2(full_src, full_dest)
            print(f"[4] Created and synced {rel_src} to {full_dest}")

print("Packaging and sync complete!")
