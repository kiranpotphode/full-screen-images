=== Full Screen Images ===
Contributors: kiranpotphode
Tags: image, full screen, viewer, zoom, pan
Requires at least: 6.6
Tested up to: 7.1
Requires PHP: 7.4
Stable tag: 1.1.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

View images on the full screen and pan around them with the mouse or touch position.

== Description ==

Full Screen Images opens an image on the full screen when a visitor clicks it. Moving the mouse, or touching and dragging, pans around the image, so large and detailed images can be seen up close.

* Works with any image or link that has the `full-screen-image` class.
* Optional title and caption at the bottom of the viewer.
* Optional higher resolution version of the image for the viewer.
* Closes on a click on the image or with the Escape key.
* Small and light: two small scripts, loaded in the footer, no jQuery, no settings to store.

= How to use =

Add the `full-screen-image` class to an image, or to a link to an image file. The element needs one of these attributes, pointing to an image file:

* `data-image`: the image to open in the viewer, for example a higher resolution version;
* otherwise, for images, the largest size in the image's `srcset` (WordPress adds it to images from the Media Library), or else `src`;
* `href` for links.

To show a title and a caption, add the `data-title` and `data-caption` attributes. Without `data-title`, the `title` attribute is used. Both are shown as plain text.

Example:

`<img class="full-screen-image" src="photo-1024.jpg" data-image="photo-4000.jpg" data-title="Harbour at dawn" data-caption="Taken from the old lighthouse." alt="Boats in a harbour at dawn">`

In the block editor, select an Image block, open **Advanced** in the block settings, and add `full-screen-image` to **Additional CSS class(es)**.

Settings → Full Screen Images in the WordPress admin repeats these steps.

= Third-party code =

The viewer is based on [Intense Image Viewer](https://github.com/tholman/intense-images) by [Tim Holman](https://github.com/tholman), released under the MIT licence. The plugin ships a modified copy in `js/intense.js`, with the licence notice and a list of the changes at the top of the file.

== Installation ==

1. In the WordPress admin, go to **Plugins → Add New Plugin** and search for "Full Screen Images".
2. Click **Install Now**, then **Activate**.
3. Add the `full-screen-image` class to the images you want to open on the full screen (see the Description).

To install it manually, upload the `full-screen-images` folder to `/wp-content/plugins/` and activate the plugin on the **Plugins** screen.

== Frequently Asked Questions ==

= How do I use it in the block editor? =

Select an Image block, open **Advanced** in the block settings, and add `full-screen-image` to **Additional CSS class(es)**.

= What happens with linked images and "Expand on click"? =

If an image with the class links to an image file (for example "Link to: Media File"), the viewer opens that file. If it links to a page, the link works as usual and the viewer doesn't open. Image blocks with "Expand on click" turned on open in the WordPress lightbox instead.

= Can the viewer show a larger version of the image? =

Yes. For images from the Media Library, the viewer opens the largest size WordPress lists for the image (up to 2048 pixels wide by default). To open another file, for example the original upload, put its URL in the `data-image` attribute. The page keeps showing the smaller image.

= How do I close the viewer? =

Click the image, or press the Escape key.

= Can I use HTML in the title or caption? =

No. The title and caption are shown as plain text.

= Does the plugin need jQuery? =

No. Since version 1.1.0 the scripts don't use jQuery.

= Does the plugin store any data? =

No. It has no settings and stores nothing in the database, so there is nothing to clean up when you delete it. It sends no data to other sites.

= Where is the source code? =

On GitHub: [kiranpotphode/full-screen-images](https://github.com/kiranpotphode/full-screen-images). The JavaScript in the plugin is not minified, so the files in the plugin are the source.

== Screenshots ==

1. An image with the `full-screen-image` class on a page.
2. The image open on the full screen, with its title and caption. Move the mouse to pan around it.
3. In the block editor, add the class under Advanced → Additional CSS class(es).
4. The help page under Settings → Full Screen Images.

== Changelog ==

= 1.1.0 =
* Security hardening of captions.
* Works with the Image block: add the `full-screen-image` class under Advanced. Images linked to their file open in the viewer, links to pages keep working, and "Expand on click" uses the WordPress lightbox.
* The viewer opens the largest image size available.
* The viewer is an accessible dialog: it takes the focus and gives it back on close, Tab stays inside it, and the enlarged image keeps its alt text.
* A click anywhere in the viewer closes it. Escape still works.
* Fixed: themes that limit image width (for example Twenty Twenty-One) moved the image off screen and broke panning.
* Fixed: a double click opened two viewers and left the page locked.
* Scripts load in the footer, deferred, without jQuery, with the plugin version for caching.
* The help page under Settings is translatable, and the "More Info" link points to it correctly.
* Requires WordPress 6.6 and PHP 7.4. Tested up to WordPress 7.1.

= 1.0.2 =
* PHPCS fixes.
* Tested up to WordPress 6.5.2.

= 1.0.1 =
* Tested up to WordPress 4.8.

= 1.0 =
* Plugin released.

== Upgrade Notice ==

= 1.1.0 =
Security hardening, Image block support, accessibility and theme compatibility fixes. Requires WordPress 6.6 and PHP 7.4. Recommended for all users.
