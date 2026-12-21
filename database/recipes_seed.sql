USE recipe_nutrition;
SET NAMES utf8mb4;

START TRANSACTION;

-- Tài khoản demo: test@example.com / password123 (chạy lại sẽ đặt lại mật khẩu này)
INSERT INTO users (full_name, email, password_hash)
VALUES ('Demo User', 'test@example.com', '$2a$10$whuqfsBlvgPjNnJreejXaObELZahM7A4e58rGin5EGrJsZQh61w5i') AS demo
ON DUPLICATE KEY UPDATE full_name = demo.full_name, password_hash = demo.password_hash;

-- Xóa món hệ thống cũ; nguyên liệu, các bước và yêu thích của chúng bị xóa theo (ON DELETE CASCADE).
DELETE FROM recipes WHERE user_id IS NULL;


-- 1. Canh rau ngót thịt băm
INSERT INTO recipes (title, description, image_url, prep_time, cook_time, servings, calories, protein_g, carbs_g, fat_g) VALUES
('Canh rau ngót thịt băm', 'Canh rau ngót nấu thịt băm ngọt mát, xong trong 15 phút, món canh quen thuộc nhất của bữa cơm nhà.',
 'https://images.pexels.com/photos/35096093/pexels-photo-35096093.jpeg?auto=compress&cs=tinysrgb&w=1080&h=810&fit=crop',
 15, 10, 3, 85, 10.0, 3.0, 3.5);
SET @r = LAST_INSERT_ID();
INSERT INTO ingredients (recipe_id, name, quantity, unit) VALUES
(@r, 'Rau ngót', 200, 'g'),
(@r, 'Thịt nạc xay', 100, 'g'),
(@r, 'Hành tím', 1, 'củ'),
(@r, 'Nước lọc', 1000, 'ml'),
(@r, 'Dầu ăn', 1, 'muỗng cà phê'),
(@r, 'Nước mắm', 1.5, 'muỗng canh'),
(@r, 'Hạt nêm', 0.5, 'muỗng cà phê'),
(@r, 'Tiêu xay', 0.25, 'muỗng cà phê');
INSERT INTO instructions (recipe_id, step_number, description) VALUES
(@r, 1, 'Tuốt rau ngót: cầm phần ngọn, vuốt ngược từ ngọn xuống gốc để lấy lá, bỏ cọng già (phần ngọn non giữ lại). Rửa rau 2–3 lần nước, để ráo.'),
(@r, 2, 'Vò nhẹ lá rau ngót bằng tay cho hơi dập để rau nhanh chín và nước canh ngọt hơn. Nhà có trẻ nhỏ thì thái nhỏ rau.'),
(@r, 3, 'Băm hành tím, chia đôi. Một nửa trộn với thịt xay, 1/2 muỗng canh nước mắm và tiêu, ướp 10 phút. Nửa còn lại để phi.'),
(@r, 4, 'Đun 1 muỗng cà phê dầu trong nồi ở lửa vừa, phi phần hành tím còn lại khoảng 30 giây đến khi thơm. Cho thịt vào, dùng đũa đánh tơi và đảo 2 phút đến khi thịt chuyển màu trắng. Xào thịt trước giúp canh thơm và nước trong hơn.'),
(@r, 5, 'Đổ 1 lít nước vào nồi, đun sôi, hớt bọt rồi nấu thêm 3 phút.'),
(@r, 6, 'Cho rau ngót vào, đảo đều và đun sôi lại khoảng 2–3 phút đến khi rau chuyển xanh đậm và mềm. Không đậy nắp và không nấu lâu, rau sẽ bị vàng và mất vị ngọt.'),
(@r, 7, 'Nêm 1 muỗng canh nước mắm còn lại và 1/2 muỗng cà phê hạt nêm, nếm vừa ăn rồi tắt bếp. Ăn nóng với cơm.');

-- 2. Canh chua cá lóc
INSERT INTO recipes (title, description, image_url, prep_time, cook_time, servings, calories, protein_g, carbs_g, fat_g) VALUES
('Canh chua cá lóc', 'Canh chua miền Nam với cá lóc, dứa, cà chua và đậu bắp.',
 'https://images.pexels.com/photos/11444803/pexels-photo-11444803.jpeg?auto=compress&cs=tinysrgb&w=1080&h=810&fit=crop',
 25, 20, 3, 180, 20.0, 12.0, 6.0);
SET @r = LAST_INSERT_ID();
INSERT INTO ingredients (recipe_id, name, quantity, unit) VALUES
(@r, 'Cá lóc (cắt khúc)', 400, 'g'),
(@r, 'Me chua (me vắt)', 30, 'g'),
(@r, 'Nước lọc', 1000, 'ml'),
(@r, 'Dứa (thơm)', 100, 'g'),
(@r, 'Cà chua', 2, 'quả'),
(@r, 'Đậu bắp', 4, 'quả'),
(@r, 'Bạc hà (dọc mùng)', 1, 'cây'),
(@r, 'Giá đỗ', 50, 'g'),
(@r, 'Rau om, ngò gai', 20, 'g'),
(@r, 'Tỏi', 3, 'tép'),
(@r, 'Ớt tươi', 1, 'quả'),
(@r, 'Dầu ăn', 1, 'muỗng canh'),
(@r, 'Nước mắm', 2, 'muỗng canh'),
(@r, 'Đường', 1.5, 'muỗng canh'),
(@r, 'Muối', 1, 'muỗng cà phê'),
(@r, 'Tiêu xay', 0.5, 'muỗng cà phê');
INSERT INTO instructions (recipe_id, step_number, description) VALUES
(@r, 1, 'Sơ chế cá: chà cá với 1/2 muỗng cà phê muối, rửa dưới vòi nước và cạo sạch lớp nhớt. Nếu cá chưa cắt thì cắt khúc dày 2–3 cm. Ướp cá với 1 muỗng canh nước mắm và tiêu trong 10 phút.'),
(@r, 2, 'Ngâm me với 100 ml nước sôi khoảng 10 phút, dùng muỗng dằm cho me tan ra, rồi lọc qua rây lấy nước, bỏ hạt và bã.'),
(@r, 3, 'Cà chua bổ múi cau (mỗi quả 6 miếng). Dứa thái lát mỏng. Đậu bắp cắt xéo làm đôi. Bạc hà tước lớp vỏ ngoài, cắt xéo khúc 3 cm, bóp với 1/2 muỗng cà phê muối rồi rửa lại, vắt ráo (để bạc hà không bị ngứa). Giá rửa sạch. Rau om, ngò gai thái nhỏ. Tỏi băm, ớt thái lát.'),
(@r, 4, 'Phi tỏi: đun 1 muỗng canh dầu ăn ở lửa nhỏ, cho tỏi vào đảo 1–2 phút. Khi tỏi vàng nhạt thì tắt bếp và múc ra chén ngay, vì tỏi vàng đậm là sắp cháy và sẽ bị đắng.'),
(@r, 5, 'Đun sôi 1 lít nước, cho dứa và cà chua vào nấu 3 phút đến khi cà chua hơi mềm, rồi đổ nước me vào.'),
(@r, 6, 'Khi nước sôi trở lại, thả nhẹ cá vào, hạ lửa vừa và nấu 7–8 phút. Không khuấy mạnh vì cá dễ nát. Hớt bọt nổi lên. Cá chín khi thịt chuyển trắng đục và dùng đũa xiên vào thấy mềm.'),
(@r, 7, 'Cho đậu bắp vào nấu 2 phút. Nêm 1 muỗng canh nước mắm còn lại và 1,5 muỗng canh đường. Nếm thử: canh phải có vị chua, ngọt, mặn hài hòa. Thiếu chua thì thêm nước me, thiếu ngọt thì thêm chút đường.'),
(@r, 8, 'Cho bạc hà và giá vào, đun sôi lại là tắt bếp ngay để rau còn giòn. Múc canh ra tô, rắc rau om, ngò gai, tỏi phi và ớt. Ăn nóng với cơm trắng.');

-- 3. Rau củ luộc chấm kho quẹt
INSERT INTO recipes (title, description, image_url, prep_time, cook_time, servings, calories, protein_g, carbs_g, fat_g) VALUES
('Rau củ luộc chấm kho quẹt', 'Đĩa rau củ luộc xanh giòn chấm kho quẹt tóp mỡ, tôm khô mặn ngọt, đậm đà đưa cơm.',
 'https://images.pexels.com/photos/13023449/pexels-photo-13023449.jpeg?auto=compress&cs=tinysrgb&w=1080&h=810&fit=crop',
 15, 25, 3, 190, 7.5, 20.0, 9.0);
SET @r = LAST_INSERT_ID();
INSERT INTO ingredients (recipe_id, name, quantity, unit) VALUES
(@r, 'Bắp cải', 200, 'g'),
(@r, 'Đậu bắp', 6, 'quả'),
(@r, 'Cà rốt', 1, 'củ'),
(@r, 'Su su', 1, 'quả'),
(@r, 'Đậu que', 100, 'g'),
(@r, 'Muối (để luộc rau)', 1, 'muỗng cà phê'),
(@r, 'Thịt ba chỉ', 50, 'g'),
(@r, 'Tôm khô', 15, 'g'),
(@r, 'Hành tím', 2, 'củ'),
(@r, 'Tỏi', 2, 'tép'),
(@r, 'Nước mắm', 3, 'muỗng canh'),
(@r, 'Đường', 2, 'muỗng canh'),
(@r, 'Tiêu xay', 0.5, 'muỗng cà phê'),
(@r, 'Ớt tươi', 1, 'quả');
INSERT INTO instructions (recipe_id, step_number, description) VALUES
(@r, 1, 'Ngâm tôm khô trong nước ấm 10 phút cho mềm, vắt ráo rồi băm nhỏ. Thịt ba chỉ thái hạt lựu cỡ 0,5 cm. Hành tím, tỏi băm. Ớt thái lát.'),
(@r, 2, 'Sơ chế rau củ: bắp cải cắt miếng to, đậu bắp cắt bỏ cuống, cà rốt và su su gọt vỏ rồi thái lát dày 0,5 cm, đậu que tước xơ và cắt khúc 5 cm. Rửa sạch.'),
(@r, 3, 'Làm kho quẹt: cho thịt ba chỉ vào nồi nhỏ (không cần dầu), để lửa vừa 4–5 phút, đảo đều đến khi thịt ra mỡ và vàng giòn thành tóp mỡ. Thêm hành tỏi và tôm khô, đảo 1 phút đến khi thơm.'),
(@r, 4, 'Cho 3 muỗng canh nước mắm, 2 muỗng canh đường, 4 muỗng canh nước và tiêu vào, khuấy đều. Hạ lửa nhỏ, rim 8–10 phút, khuấy thường xuyên để không cháy đáy, đến khi hỗn hợp sánh như mật (kéo muỗng qua đáy nồi thấy để lại vệt). Thêm ớt rồi tắt bếp. Kho quẹt sẽ đặc hơn khi nguội, nên đừng rim quá khô.'),
(@r, 5, 'Luộc rau: đun sôi khoảng 2 lít nước với 1 muỗng cà phê muối. Luộc lần lượt từ loại lâu chín đến loại nhanh chín: cà rốt và su su 4–5 phút, đậu que 3 phút, bắp cải 2–3 phút, đậu bắp 2 phút. Vớt ra khi rau vừa mềm mà vẫn còn giòn, màu tươi.'),
(@r, 6, 'Thả rau vừa vớt vào thau nước lạnh khoảng 1 phút để rau giữ màu xanh và giòn, rồi vớt ra để ráo, xếp ra đĩa.'),
(@r, 7, 'Múc kho quẹt ra chén nhỏ, chấm rau ăn kèm cơm trắng. Nước luộc rau có thể nêm chút muối để làm canh.');

-- 4. Thịt rang cháy cạnh
INSERT INTO recipes (title, description, image_url, prep_time, cook_time, servings, calories, protein_g, carbs_g, fat_g) VALUES
('Thịt rang cháy cạnh', 'Thịt ba chỉ rang đến khi cháy cạnh vàng nâu, thơm hành, mặn ngọt rất đưa cơm.',
 'https://images.pexels.com/photos/3727183/pexels-photo-3727183.jpeg?auto=compress&cs=tinysrgb&w=1080&h=810&fit=crop',
 15, 20, 3, 365, 19.0, 5.5, 30.0);
SET @r = LAST_INSERT_ID();
INSERT INTO ingredients (recipe_id, name, quantity, unit) VALUES
(@r, 'Thịt ba chỉ', 400, 'g'),
(@r, 'Hành tím', 3, 'củ'),
(@r, 'Hành lá', 3, 'cây'),
(@r, 'Nước mắm', 2, 'muỗng canh'),
(@r, 'Đường', 1, 'muỗng canh'),
(@r, 'Tiêu xay', 0.5, 'muỗng cà phê'),
(@r, 'Muối', 0.5, 'muỗng cà phê'),
(@r, 'Ớt tươi', 1, 'quả');
INSERT INTO instructions (recipe_id, step_number, description) VALUES
(@r, 1, 'Chà thịt với 1/2 muỗng cà phê muối, rửa sạch và thấm khô. Thái lát mỏng khoảng 3–4 mm sao cho miếng nào cũng có cả nạc lẫn mỡ. Để thịt vào ngăn đá 20 phút trước khi thái sẽ dễ thái hơn.'),
(@r, 2, 'Hành tím: 1 củ băm nhỏ, 2 củ thái lát mỏng. Hành lá cắt khúc 3 cm, phần gốc trắng đập dập. Ớt thái lát.'),
(@r, 3, 'Ướp thịt với hành tím băm, 1 muỗng canh nước mắm và tiêu trong 10 phút.'),
(@r, 4, 'Cho thịt vào chảo (không cần dầu), dàn thành một lớp rồi đun lửa vừa. Để yên 3–4 phút cho thịt ra mỡ và mặt dưới vàng rồi mới đảo. Rang tiếp 8–10 phút, thỉnh thoảng đảo, đến khi thịt săn lại, mép miếng thịt cong lên và cháy cạnh vàng nâu.'),
(@r, 5, 'Nếu chảo có nhiều mỡ, nghiêng chảo chắt bớt ra bát, chỉ để lại khoảng 1 muỗng canh.'),
(@r, 6, 'Thêm hành tím thái lát và phần gốc hành lá, đảo khoảng 1 phút đến khi hành thơm và hơi vàng.'),
(@r, 7, 'Rắc đều 1 muỗng canh đường lên thịt, đảo 1 phút cho đường tan và bám vào thịt thành lớp bóng màu cánh gián. Rưới 1 muỗng canh nước mắm còn lại quanh thành chảo, đảo nhanh khoảng 1 phút đến khi nước mắm cạn và thịt bóng đều.'),
(@r, 8, 'Cho phần lá hành và ớt vào, đảo 15 giây rồi tắt bếp. Ăn nóng với cơm, kèm dưa chua hoặc rau luộc.');

-- 5. Trứng đúc thịt
INSERT INTO recipes (title, description, image_url, prep_time, cook_time, servings, calories, protein_g, carbs_g, fat_g) VALUES
('Trứng đúc thịt', 'Trứng rán dày với thịt băm và hành lá, vàng mềm, làm nhanh cho bữa cơm vội.',
 'https://images.pexels.com/photos/28573374/pexels-photo-28573374.jpeg?auto=compress&cs=tinysrgb&w=1080&h=810&fit=crop',
 10, 15, 2, 305, 21.0, 2.0, 24.0);
SET @r = LAST_INSERT_ID();
INSERT INTO ingredients (recipe_id, name, quantity, unit) VALUES
(@r, 'Trứng gà', 4, 'quả'),
(@r, 'Thịt heo xay', 100, 'g'),
(@r, 'Hành lá', 2, 'cây'),
(@r, 'Hành tím', 1, 'củ'),
(@r, 'Nước mắm', 1, 'muỗng canh'),
(@r, 'Tiêu xay', 0.25, 'muỗng cà phê'),
(@r, 'Dầu ăn', 1, 'muỗng canh');
INSERT INTO instructions (recipe_id, step_number, description) VALUES
(@r, 1, 'Hành tím băm nhỏ, hành lá thái nhỏ.'),
(@r, 2, 'Ướp thịt xay với hành tím băm, 1/2 muỗng canh nước mắm và tiêu trong 10 phút.'),
(@r, 3, 'Đập trứng vào tô, thêm 1/2 muỗng canh nước mắm còn lại, dùng đũa đánh tan khoảng 30 giây.'),
(@r, 4, 'Đun 1/2 muỗng canh dầu trong chảo chống dính cỡ 20–24 cm ở lửa vừa. Cho thịt vào, đánh tơi và xào 3–4 phút đến khi thịt chín và ráo nước. Múc thịt cho vào tô trứng, thêm hành lá, trộn đều.'),
(@r, 5, 'Lau sơ chảo, thêm 1/2 muỗng canh dầu và láng đều khắp đáy chảo. Đổ hỗn hợp trứng vào, dàn đều mặt. Hạ lửa nhỏ, đậy nắp, để yên 5–6 phút đến khi mặt dưới vàng và mặt trên đã se lại, không còn lỏng.'),
(@r, 6, 'Lật trứng: úp một chiếc đĩa lên miệng chảo rồi lật ngược chảo cho trứng nằm trên đĩa, sau đó trượt trứng trở lại chảo với mặt chưa vàng ở dưới. Rán thêm 2–3 phút đến khi vàng đều. Không để lửa lớn, trứng sẽ cháy đáy trong khi bên trong còn sống.'),
(@r, 7, 'Cắt trứng thành miếng vừa ăn. Ăn với cơm, chấm nước mắm ớt hoặc tương ớt.');

-- 6. Salad rau củ
INSERT INTO recipes (title, description, image_url, prep_time, cook_time, servings, calories, protein_g, carbs_g, fat_g) VALUES
('Salad rau củ', 'Salad rau củ tươi giòn với sốt dầu ô liu và chanh, ít calo, nhiều chất xơ.',
 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=1080&h=810&q=80&auto=format&fit=crop',
 15, 0, 2, 110, 2.5, 12.0, 7.0);
SET @r = LAST_INSERT_ID();
INSERT INTO ingredients (recipe_id, name, quantity, unit) VALUES
(@r, 'Xà lách', 100, 'g'),
(@r, 'Cà chua bi', 6, 'quả'),
(@r, 'Dưa leo', 1, 'quả'),
(@r, 'Cà rốt', 1, 'củ'),
(@r, 'Bắp cải tím', 50, 'g'),
(@r, 'Dầu ô liu', 1, 'muỗng canh'),
(@r, 'Nước cốt chanh', 1, 'muỗng canh'),
(@r, 'Mật ong', 1, 'muỗng cà phê'),
(@r, 'Muối', 0.25, 'muỗng cà phê'),
(@r, 'Tiêu xay', 0.25, 'muỗng cà phê');
INSERT INTO instructions (recipe_id, step_number, description) VALUES
(@r, 1, 'Tách từng lá xà lách và bắp cải tím, rửa dưới vòi nước, ngâm nước muối loãng 5 phút rồi rửa lại.'),
(@r, 2, 'Để rau thật ráo: dùng rổ quay rau hoặc thấm khô bằng khăn giấy. Rau còn ướt sẽ làm sốt bị loãng và không bám vào rau.'),
(@r, 3, 'Xé xà lách thành miếng vừa ăn bằng tay (cắt bằng dao dễ bị thâm mép). Bắp cải tím thái sợi thật mỏng. Cà rốt gọt vỏ, bào sợi. Dưa leo thái lát mỏng. Cà chua bi cắt đôi.'),
(@r, 4, 'Pha sốt: cho vào một lọ nhỏ có nắp 1 muỗng canh dầu ô liu, 1 muỗng canh nước cốt chanh, 1 muỗng cà phê mật ong, muối và tiêu. Đậy nắp, lắc mạnh khoảng 15 giây đến khi sốt hơi đục và sánh lại. Nếm thấy chua gắt thì thêm chút mật ong.'),
(@r, 5, 'Cho toàn bộ rau củ vào tô lớn, rưới sốt lên, dùng hai muỗng trộn nhẹ tay từ dưới lên khoảng 30 giây cho sốt bám đều.'),
(@r, 6, 'Ăn ngay sau khi trộn. Chỉ rưới sốt ngay trước khi ăn, vì để lâu rau sẽ héo và ra nước.');

-- 7. Cá kho tộ
INSERT INTO recipes (title, description, image_url, prep_time, cook_time, servings, calories, protein_g, carbs_g, fat_g) VALUES
('Cá kho tộ', 'Cá kho đậm đà với nước màu, tiêu và hành, ăn với cơm nóng.',
 'https://images.pexels.com/photos/37220339/pexels-photo-37220339.jpeg?auto=compress&cs=tinysrgb&w=1080&h=810&fit=crop',
 35, 45, 3, 260, 24.0, 8.0, 14.0);
SET @r = LAST_INSERT_ID();
INSERT INTO ingredients (recipe_id, name, quantity, unit) VALUES
(@r, 'Cá basa hoặc cá lóc', 500, 'g'),
(@r, 'Nước mắm', 2, 'muỗng canh'),
(@r, 'Đường', 1.5, 'muỗng canh'),
(@r, 'Hành tím', 3, 'củ'),
(@r, 'Tỏi', 2, 'tép'),
(@r, 'Ớt tươi', 1, 'quả'),
(@r, 'Tiêu xay', 1, 'muỗng cà phê'),
(@r, 'Nước dừa tươi', 200, 'ml'),
(@r, 'Dầu ăn', 1, 'muỗng canh'),
(@r, 'Muối', 0.5, 'muỗng cà phê'),
(@r, 'Hành lá', 2, 'cây');
INSERT INTO instructions (recipe_id, step_number, description) VALUES
(@r, 1, 'Chà cá với 1/2 muỗng cà phê muối, rửa sạch dưới vòi nước cho bớt nhớt và mùi tanh. Cắt khúc dày 2–3 cm, thấm khô bằng giấy bếp.'),
(@r, 2, 'Băm nhỏ hành tím và tỏi. Thái lát ớt. Cắt hành lá khúc 3 cm.'),
(@r, 3, 'Cho cá vào tô cùng 2 muỗng canh nước mắm, 1/2 muỗng canh đường, một nửa phần hành tỏi băm và 1/2 muỗng cà phê tiêu. Trộn nhẹ tay, để ướp 20 phút.'),
(@r, 4, 'Thắng nước màu: cho 1 muỗng canh đường và 1 muỗng canh nước vào tộ (hoặc nồi nhỏ), đun lửa vừa và không khuấy. Khoảng 3–4 phút sau, khi đường chuyển sang màu nâu cánh gián thì hạ lửa nhỏ ngay. Nếu đường chuyển đen và có mùi khét là đã bị đắng, phải đổ đi làm lại.'),
(@r, 5, 'Cho dầu ăn và phần hành tỏi băm còn lại vào, phi khoảng 30 giây đến khi dậy mùi thơm.'),
(@r, 6, 'Xếp cá thành một lớp trong tộ, rưới hết nước ướp lên. Để lửa vừa, mỗi mặt 2 phút cho cá săn lại và bắt màu. Lật nhẹ tay để cá không bị vỡ.'),
(@r, 7, 'Đổ nước dừa vào gần ngập mặt cá. Đun sôi rồi hạ lửa nhỏ, kho liu riu không đậy nắp trong 30–40 phút. Thỉnh thoảng múc nước kho rưới lên mặt cá, không đảo.'),
(@r, 8, 'Khi nước kho sánh lại và chỉ còn khoảng 1/4 thì nếm thử: nhạt thì thêm chút nước mắm, mặn thì thêm chút nước dừa. Rắc phần tiêu còn lại, ớt và hành lá rồi tắt bếp. Ăn nóng với cơm trắng.');

-- 8. Thịt kho tàu
INSERT INTO recipes (title, description, image_url, prep_time, cook_time, servings, calories, protein_g, carbs_g, fat_g) VALUES
('Thịt kho tàu', 'Thịt ba chỉ kho trứng với nước dừa, mềm béo, đậm vị, món truyền thống ngày Tết.',
 'https://images.pexels.com/photos/36126349/pexels-photo-36126349.jpeg?auto=compress&cs=tinysrgb&w=1080&h=810&fit=crop',
 45, 85, 4, 520, 30.0, 10.0, 38.0);
SET @r = LAST_INSERT_ID();
INSERT INTO ingredients (recipe_id, name, quantity, unit) VALUES
(@r, 'Thịt ba chỉ', 600, 'g'),
(@r, 'Trứng vịt (hoặc trứng gà)', 4, 'quả'),
(@r, 'Nước dừa tươi', 500, 'ml'),
(@r, 'Nước mắm', 3, 'muỗng canh'),
(@r, 'Đường', 2, 'muỗng canh'),
(@r, 'Hành tím', 3, 'củ'),
(@r, 'Tỏi', 3, 'tép'),
(@r, 'Tiêu xay', 1, 'muỗng cà phê'),
(@r, 'Dầu ăn', 1, 'muỗng canh'),
(@r, 'Muối', 1, 'muỗng cà phê'),
(@r, 'Ớt tươi', 1, 'quả');
INSERT INTO instructions (recipe_id, step_number, description) VALUES
(@r, 1, 'Chà thịt với 1/2 muỗng cà phê muối, rửa sạch. Chần thịt trong nồi nước sôi 3 phút, vớt ra rửa lại bằng nước lạnh cho sạch bọt bẩn. Cắt miếng vuông khoảng 4 cm (thịt sẽ co lại khi kho).'),
(@r, 2, 'Băm nhỏ hành tím và tỏi. Ướp thịt với 2 muỗng canh nước mắm, 1 muỗng canh đường, hành tỏi băm và 1/2 muỗng cà phê tiêu trong 30 phút.'),
(@r, 3, 'Luộc trứng: cho trứng vào nồi nước lạnh với 1/2 muỗng cà phê muối, đun sôi rồi luộc thêm 10 phút. Vớt ra ngâm nước lạnh 5 phút cho dễ bóc vỏ. Bóc vỏ xong, dùng tăm châm vài lỗ quanh quả trứng để trứng thấm vị.'),
(@r, 4, 'Thắng nước màu: cho 1 muỗng canh đường và 1 muỗng canh dầu ăn vào nồi, đun lửa vừa, không khuấy. Khi đường tan và chuyển màu nâu cánh gián (khoảng 3–4 phút) thì hạ lửa nhỏ ngay. Nếu đường bốc khói đen và có mùi khét thì phải đổ đi làm lại.'),
(@r, 5, 'Gắp thịt vào nồi (giữ lại nước ướp), đảo ở lửa vừa khoảng 5 phút cho thịt săn lại, bắt màu nâu đều và hơi tiết mỡ. Đứng lùi ra một chút vì nước màu nóng có thể bắn.'),
(@r, 6, 'Đổ nước ướp và 500 ml nước dừa vào, nước phải vừa ngập thịt (thiếu thì thêm nước lọc). Đun sôi, hớt sạch bọt, rồi hạ lửa nhỏ nhất, đậy hé nắp, kho 45 phút.'),
(@r, 7, 'Thả trứng vào, kho thêm 20–30 phút, thỉnh thoảng lật trứng cho lên màu đều. Thịt được khi phần bì mềm (xiên đũa qua dễ dàng) và nước kho còn khoảng 1/3, sánh nhẹ, có màu cánh gián.'),
(@r, 8, 'Nếm lại, nhạt thì thêm 1 muỗng canh nước mắm còn lại. Rắc phần tiêu còn lại và ớt thái lát, tắt bếp. Ăn với cơm trắng, kèm dưa giá hoặc dưa cải chua.');

-- 9. Canh bí đỏ nấu tôm
INSERT INTO recipes (title, description, image_url, prep_time, cook_time, servings, calories, protein_g, carbs_g, fat_g) VALUES
('Canh bí đỏ nấu tôm', 'Canh bí đỏ bùi ngọt nấu với tôm tươi, nước canh thanh và có màu vàng đẹp mắt.',
 'https://images.pexels.com/photos/8600564/pexels-photo-8600564.jpeg?auto=compress&cs=tinysrgb&w=1080&h=810&fit=crop',
 15, 20, 3, 90, 8.5, 9.0, 2.0);
SET @r = LAST_INSERT_ID();
INSERT INTO ingredients (recipe_id, name, quantity, unit) VALUES
(@r, 'Bí đỏ', 400, 'g'),
(@r, 'Tôm', 150, 'g'),
(@r, 'Hành tím', 1, 'củ'),
(@r, 'Hành lá, ngò', 20, 'g'),
(@r, 'Nước lọc', 1000, 'ml'),
(@r, 'Dầu ăn', 1, 'muỗng cà phê'),
(@r, 'Nước mắm', 1, 'muỗng canh'),
(@r, 'Hạt nêm', 0.5, 'muỗng cà phê'),
(@r, 'Tiêu xay', 0.25, 'muỗng cà phê');
INSERT INTO instructions (recipe_id, step_number, description) VALUES
(@r, 1, 'Bí đỏ gọt vỏ (đặt bí nằm vững trên thớt và dùng dao to để không trượt tay), bỏ ruột và hạt, cắt miếng vuông khoảng 3 cm.'),
(@r, 2, 'Tôm bóc vỏ, rút chỉ lưng, rửa sạch. Băm nhỏ một nửa số tôm để nước canh ngọt hơn, nửa còn lại để nguyên con. Ướp tôm với 1 muỗng cà phê nước mắm và tiêu trong 10 phút.'),
(@r, 3, 'Hành tím băm. Hành lá và ngò thái nhỏ.'),
(@r, 4, 'Đun 1 muỗng cà phê dầu trong nồi ở lửa vừa, phi hành tím đến khi thơm, cho tôm vào xào 1–2 phút đến khi tôm chuyển đỏ.'),
(@r, 5, 'Đổ 1 lít nước vào, đun sôi rồi hớt bọt.'),
(@r, 6, 'Cho bí đỏ vào. Khi nước sôi lại thì để lửa vừa, nấu 10–12 phút đến khi bí chín mềm (xiên đũa qua dễ dàng) nhưng chưa nát. Nấu quá lâu bí sẽ tan ra làm canh đục và sệt.'),
(@r, 7, 'Nêm phần nước mắm còn lại và hạt nêm, nếm vừa ăn. Rắc hành lá, ngò, tiêu rồi tắt bếp.');

-- 10. Sườn xào chua ngọt
INSERT INTO recipes (title, description, image_url, prep_time, cook_time, servings, calories, protein_g, carbs_g, fat_g) VALUES
('Sườn xào chua ngọt', 'Sườn non rán vàng rồi rim với sốt cà chua chua ngọt, bóng đẹp, trẻ con rất thích.',
 'https://images.pexels.com/photos/35325869/pexels-photo-35325869.jpeg?auto=compress&cs=tinysrgb&w=1080&h=810&fit=crop',
 20, 30, 3, 360, 17.0, 13.0, 26.0);
SET @r = LAST_INSERT_ID();
INSERT INTO ingredients (recipe_id, name, quantity, unit) VALUES
(@r, 'Sườn non (chặt miếng 3–4 cm)', 500, 'g'),
(@r, 'Cà chua', 1, 'quả'),
(@r, 'Tỏi', 3, 'tép'),
(@r, 'Hành tím', 2, 'củ'),
(@r, 'Đường', 2, 'muỗng canh'),
(@r, 'Giấm (hoặc nước cốt chanh)', 2, 'muỗng canh'),
(@r, 'Tương cà', 2, 'muỗng canh'),
(@r, 'Nước mắm', 1.5, 'muỗng canh'),
(@r, 'Bột năng', 1, 'muỗng cà phê'),
(@r, 'Dầu ăn', 3, 'muỗng canh'),
(@r, 'Muối', 0.5, 'muỗng cà phê'),
(@r, 'Tiêu xay', 0.5, 'muỗng cà phê'),
(@r, 'Hành lá', 2, 'cây');
INSERT INTO instructions (recipe_id, step_number, description) VALUES
(@r, 1, 'Ngâm sườn trong nước pha 1/2 muỗng cà phê muối 10 phút, rửa sạch. Chần sườn trong nước sôi 3 phút, đổ bỏ nước, rửa lại cho sạch bọt. Thấm thật khô bằng giấy bếp, vì sườn còn ướt sẽ làm dầu bắn mạnh khi rán.'),
(@r, 2, 'Băm hành tím và tỏi. Ướp sườn với 1/2 muỗng canh nước mắm, một nửa phần hành tỏi băm và tiêu trong 15 phút. Cà chua thái hạt lựu, hành lá thái nhỏ.'),
(@r, 3, 'Pha sốt: khuấy tan 2 muỗng canh đường, 2 muỗng canh giấm, 2 muỗng canh tương cà, 1 muỗng canh nước mắm, 1 muỗng cà phê bột năng với 100 ml nước. Nếm thấy chua ngọt rõ và hơi mặn là được.'),
(@r, 4, 'Rán sườn: đun 3 muỗng canh dầu ở lửa vừa, xếp sườn thành một lớp, rán mỗi mặt 3–4 phút đến khi vàng đều. Đậy hờ nắp để dầu không bắn. Gắp sườn ra, chắt bớt dầu trong chảo, chỉ để lại khoảng 1 muỗng canh.'),
(@r, 5, 'Phi thơm phần hành tỏi còn lại, cho cà chua vào xào 2 phút đến khi mềm nhừ.'),
(@r, 6, 'Cho sườn vào chảo. Khuấy lại bát sốt (bột năng hay lắng dưới đáy) rồi đổ vào. Đun sôi, hạ lửa nhỏ, đậy nắp rim 10–15 phút, thỉnh thoảng đảo cho sườn thấm.'),
(@r, 7, 'Mở nắp, chỉnh lửa vừa, đảo 2–3 phút đến khi sốt sánh lại và bám bóng lên từng miếng sườn. Nếm lại, rắc hành lá rồi tắt bếp.');

-- 11. Tôm rim mặn ngọt
INSERT INTO recipes (title, description, image_url, prep_time, cook_time, servings, calories, protein_g, carbs_g, fat_g) VALUES
('Tôm rim mặn ngọt', 'Tôm rim cả vỏ với nước mắm, đường và tỏi đến khi bóng đỏ, mặn ngọt hài hòa.',
 'https://images.pexels.com/photos/5858115/pexels-photo-5858115.jpeg?auto=compress&cs=tinysrgb&w=1080&h=810&fit=crop',
 15, 20, 3, 180, 25.0, 7.0, 5.5);
SET @r = LAST_INSERT_ID();
INSERT INTO ingredients (recipe_id, name, quantity, unit) VALUES
(@r, 'Tôm cỡ vừa', 400, 'g'),
(@r, 'Tỏi', 3, 'tép'),
(@r, 'Hành tím', 2, 'củ'),
(@r, 'Nước mắm', 2, 'muỗng canh'),
(@r, 'Đường', 1.5, 'muỗng canh'),
(@r, 'Dầu ăn', 1, 'muỗng canh'),
(@r, 'Tiêu xay', 0.5, 'muỗng cà phê'),
(@r, 'Hành lá', 2, 'cây'),
(@r, 'Ớt tươi', 1, 'quả');
INSERT INTO instructions (recipe_id, step_number, description) VALUES
(@r, 1, 'Tôm cắt bỏ râu, chân và phần gai nhọn trên đầu, bỏ túi đen ở đầu tôm để tôm không bị đắng. Dùng tăm khều sợi chỉ đen ở lưng (luồn tăm vào khe vỏ thứ 2 tính từ đầu). Giữ nguyên vỏ để tôm rim giòn và đỏ đẹp. Rửa sạch, để ráo.'),
(@r, 2, 'Hành tím và tỏi băm, hành lá thái nhỏ, ớt thái lát.'),
(@r, 3, 'Ướp tôm với 1 muỗng canh nước mắm, 1/2 muỗng canh đường và một nửa phần hành tỏi băm trong 15 phút.'),
(@r, 4, 'Đun 1 muỗng canh dầu ở lửa vừa, phi phần hành tỏi còn lại đến khi vàng thơm. Cho tôm vào đảo 2–3 phút đến khi vỏ tôm chuyển đỏ hết.'),
(@r, 5, 'Thêm 1 muỗng canh nước mắm, 1 muỗng canh đường còn lại và 3 muỗng canh nước. Đun sôi rồi hạ lửa nhỏ, rim 10–12 phút, cứ 2–3 phút đảo một lần.'),
(@r, 6, 'Khi nước rim gần cạn, sánh lại và bám lên vỏ tôm thành lớp bóng màu đỏ nâu thì nếm lại. Rắc tiêu, hành lá và ớt, đảo đều rồi tắt bếp. Đừng rim đến khô kiệt vì đường sẽ cháy và bị đắng.');

-- 12. Thịt chưng mắm tép
INSERT INTO recipes (title, description, image_url, prep_time, cook_time, servings, calories, protein_g, carbs_g, fat_g) VALUES
('Thịt chưng mắm tép', 'Thịt băm chưng lửa nhỏ với mắm tép, hành tỏi, sả và ớt đến khi khô tơi, nâu đỏ, óng dầu. Mặn ngọt đậm đà, để được lâu và ăn dần với cơm nóng.',
 'https://cdn.tgdd.vn/Files/2021/09/30/1386756/huong-dan-cach-lam-mam-tep-chung-thit-dam-da-dua-com-202109301126512977.jpg',
 15, 40, 6, 250, 10.0, 7.0, 20.0);
SET @r = LAST_INSERT_ID();
INSERT INTO ingredients (recipe_id, name, quantity, unit) VALUES
(@r, 'Thịt ba chỉ nhiều nạc (xay hoặc băm nhỏ)', 300, 'g'),
(@r, 'Mắm tép', 150, 'g'),
(@r, 'Đường', 2, 'muỗng canh'),
(@r, 'Hành tím', 5, 'củ'),
(@r, 'Tỏi', 8, 'tép'),
(@r, 'Sả', 2, 'cây'),
(@r, 'Ớt tươi', 3, 'quả'),
(@r, 'Dầu ăn', 2, 'muỗng canh'),
(@r, 'Tiêu xay', 0.5, 'muỗng cà phê'),
(@r, 'Rau luộc, dưa chuột hoặc cà pháo', NULL, 'ăn kèm');
INSERT INTO instructions (recipe_id, step_number, description) VALUES
(@r, 1, 'Thịt ba chỉ chọn miếng nhiều nạc, xay hoặc băm thật nhỏ (mua thịt xay sẵn cũng được). Thịt băm nhỏ thì khi chưng mới tơi thành hạt li ti như ruốc.'),
(@r, 2, 'Hành tím, tỏi và sả (chỉ lấy phần gốc trắng) băm thật nhỏ. Ớt băm nhỏ; không ăn được cay thì bỏ hạt hoặc giảm còn 1 quả.'),
(@r, 3, 'Khuấy đều hũ mắm tép cho phần cái và phần nước hòa vào nhau, đong 150 g. Nếm thử một chút: mắm tép rất mặn và mỗi hũ mặn một khác. Món này không nêm thêm muối hay nước mắm, độ mặn chỉ đến từ mắm.'),
(@r, 4, 'Đun 2 muỗng canh dầu trong chảo (nên dùng chảo chống dính) ở lửa vừa, phi hành tỏi và sả khoảng 2 phút, đảo liên tục đến khi vàng nhạt và thơm. Đừng phi đến vàng đậm, vì còn chưng lâu nên hành tỏi sẽ cháy và bị đắng.'),
(@r, 5, 'Cho thịt vào, dùng xẻng vừa đảo vừa ấn để đánh tơi thịt, không để vón thành cục. Xào ở lửa vừa 7–10 phút đến khi thịt săn lại, ra mỡ và nước trong thịt cạn hết.'),
(@r, 6, 'Cho mắm tép, 2 muỗng canh đường và ớt băm vào, đảo đều. Hạ lửa nhỏ, chưng 25–30 phút, cứ 2–3 phút đảo một lần và vét sạch đáy chảo, vì có đường và mắm nên đáy rất dễ cháy. Lúc đầu mắm bốc mùi khá nồng, nên mở cửa sổ hoặc bật máy hút mùi. Mùi sẽ dịu dần.'),
(@r, 7, 'Món được khi hỗn hợp khô lại, tơi thành hạt nhỏ, chuyển màu nâu đỏ, dầu mỡ tách ra óng ánh quanh viền chảo, và mùi nồng đã chuyển sang thơm. Nếm lại: mặn quá thì thêm chút đường, đảo thêm 2 phút. Rắc tiêu rồi tắt bếp.'),
(@r, 8, 'Để nguội hẳn rồi cho vào hũ thủy tinh sạch, khô, đậy kín nắp, bảo quản tủ lạnh được 1–2 tuần. Mỗi lần dùng một muỗng sạch và khô để lấy. Ăn với cơm trắng nóng, kèm rau luộc, dưa chuột hoặc cà pháo.');

-- 13. Rau muống xào tỏi
INSERT INTO recipes (title, description, image_url, prep_time, cook_time, servings, calories, protein_g, carbs_g, fat_g) VALUES
('Rau muống xào tỏi', 'Rau muống xanh giòn xào lửa lớn với tỏi phi thơm, món rau quen thuộc trong bữa cơm gia đình.',
 'https://images.pexels.com/photos/7361029/pexels-photo-7361029.jpeg?auto=compress&cs=tinysrgb&w=1080&h=810&fit=crop',
 15, 7, 2, 110, 4.0, 8.0, 7.0);
SET @r = LAST_INSERT_ID();
INSERT INTO ingredients (recipe_id, name, quantity, unit) VALUES
(@r, 'Rau muống', 500, 'g'),
(@r, 'Tỏi', 5, 'tép'),
(@r, 'Dầu ăn', 1, 'muỗng canh'),
(@r, 'Nước mắm', 1, 'muỗng canh'),
(@r, 'Hạt nêm', 0.5, 'muỗng cà phê'),
(@r, 'Muối (để chần rau)', 1, 'muỗng cà phê');
INSERT INTO instructions (recipe_id, step_number, description) VALUES
(@r, 1, 'Nhặt rau muống: bỏ lá úa và phần gốc già, ngắt thành khúc dài 8–10 cm. Rửa 2–3 lần nước cho sạch, để ráo.'),
(@r, 2, 'Tỏi bóc vỏ, đập dập rồi băm nhỏ.'),
(@r, 3, 'Chần rau: đun sôi 1,5 lít nước với 1 muỗng cà phê muối. Cho rau vào, đếm khoảng 30 giây đến khi rau chuyển xanh đậm thì vớt ra, thả ngay vào thau nước lạnh (có đá càng tốt) cho rau giữ màu xanh. Vớt ra để thật ráo nước.'),
(@r, 4, 'Phi tỏi: đun chảo ở lửa vừa với 1 muỗng canh dầu, cho 2/3 phần tỏi vào đảo 30–40 giây đến khi tỏi vàng nhạt và thơm. Tỏi chuyển màu rất nhanh, thấy vàng là phải làm bước tiếp theo ngay.'),
(@r, 5, 'Vặn lửa lớn, cho rau vào đảo nhanh và liên tục trong 1–2 phút.'),
(@r, 6, 'Rưới 1 muỗng canh nước mắm quanh thành chảo cho dậy mùi, thêm 1/2 muỗng cà phê hạt nêm, đảo đều 30 giây. Rau vừa chín khi thân xanh bóng và vẫn còn giòn.'),
(@r, 7, 'Tắt bếp, cho phần tỏi sống còn lại vào đảo đều để rau thơm hơn, rồi múc ra đĩa ăn ngay. Để lâu rau sẽ bị thâm.');

-- 14. Canh khổ qua nhồi thịt
INSERT INTO recipes (title, description, image_url, prep_time, cook_time, servings, calories, protein_g, carbs_g, fat_g) VALUES
('Canh khổ qua nhồi thịt', 'Khổ qua nhồi thịt băm, mộc nhĩ, miến nấu mềm, vị đắng nhẹ và nước canh ngọt thanh.',
 'https://images.pexels.com/photos/36126354/pexels-photo-36126354.jpeg?auto=compress&cs=tinysrgb&w=1080&h=810&fit=crop',
 25, 30, 3, 230, 15.5, 11.0, 13.5);
SET @r = LAST_INSERT_ID();
INSERT INTO ingredients (recipe_id, name, quantity, unit) VALUES
(@r, 'Khổ qua (mướp đắng)', 3, 'quả'),
(@r, 'Thịt heo xay', 250, 'g'),
(@r, 'Mộc nhĩ', 5, 'g'),
(@r, 'Miến', 20, 'g'),
(@r, 'Hành tím', 2, 'củ'),
(@r, 'Hành lá, ngò', 20, 'g'),
(@r, 'Nước lọc', 1200, 'ml'),
(@r, 'Nước mắm', 1.5, 'muỗng canh'),
(@r, 'Hạt nêm', 1, 'muỗng cà phê'),
(@r, 'Tiêu xay', 0.5, 'muỗng cà phê'),
(@r, 'Muối (ngâm khổ qua)', 1, 'muỗng cà phê');
INSERT INTO instructions (recipe_id, step_number, description) VALUES
(@r, 1, 'Ngâm mộc nhĩ và miến trong nước ấm 10–15 phút cho nở mềm, vắt ráo. Mộc nhĩ cắt bỏ chân, băm nhỏ. Miến cắt khúc 1–2 cm.'),
(@r, 2, 'Khổ qua rửa sạch, cắt khúc dài 4–5 cm. Dùng muỗng cà phê nạo sạch ruột và lớp màng trắng bên trong, vì đây là phần đắng nhất. Ngâm khổ qua vào nước có 1 muỗng cà phê muối trong 10 phút cho bớt đắng, rồi rửa lại và để ráo.'),
(@r, 3, 'Trộn nhân: hành tím băm, thịt xay, mộc nhĩ, miến, phần gốc hành lá thái nhỏ, 1/2 muỗng canh nước mắm, 1/2 muỗng cà phê hạt nêm và tiêu. Trộn và quết nhẹ cho nhân dẻo, kết dính.'),
(@r, 4, 'Nhồi nhân vào từng khúc khổ qua, ấn thật chặt để nhân đầy và không rơi ra khi nấu. Nhân còn dư thì vo thành viên nhỏ để thả vào canh.'),
(@r, 5, 'Đun sôi 1,2 lít nước, thả khổ qua nhồi thịt (và các viên thịt) vào. Khi sôi lại thì hớt bọt, hạ lửa nhỏ, nấu 25–30 phút đến khi khổ qua mềm, ngả màu xanh vàng và nhân chín (cắt thử một khúc thấy nhân không còn hồng). Nấu lửa nhỏ để nhân không bung ra ngoài.'),
(@r, 6, 'Nêm 1 muỗng canh nước mắm và 1/2 muỗng cà phê hạt nêm còn lại, nếm vừa ăn. Rắc hành lá, ngò và tiêu rồi tắt bếp. Khổ qua nấu càng mềm càng bớt đắng, người chưa quen ăn có thể nấu thêm 5–10 phút.');

-- 15. Giả cầy
INSERT INTO recipes (title, description, image_url, prep_time, cook_time, servings, calories, protein_g, carbs_g, fat_g) VALUES
('Giả cầy', 'Chân giò om riềng, mẻ, mắm tôm và nghệ kiểu miền Bắc, da mềm, thơm và đậm vị.',
 'https://images.unsplash.com/photo-1759392773285-0f86affdf1df?w=1080&h=810&q=80&auto=format&fit=crop',
 90, 60, 4, 420, 33.0, 4.0, 30.0);
SET @r = LAST_INSERT_ID();
INSERT INTO ingredients (recipe_id, name, quantity, unit) VALUES
(@r, 'Chân giò heo (chặt miếng)', 1000, 'g'),
(@r, 'Riềng', 100, 'g'),
(@r, 'Nghệ tươi (hoặc 1 muỗng cà phê bột nghệ)', 30, 'g'),
(@r, 'Mẻ', 3, 'muỗng canh'),
(@r, 'Mắm tôm', 1, 'muỗng canh'),
(@r, 'Sả', 2, 'cây'),
(@r, 'Hành tím', 3, 'củ'),
(@r, 'Tỏi', 3, 'tép'),
(@r, 'Nước mắm', 1, 'muỗng canh'),
(@r, 'Đường', 1, 'muỗng cà phê'),
(@r, 'Dầu ăn', 1, 'muỗng canh'),
(@r, 'Nước lọc', 700, 'ml'),
(@r, 'Lá lốt', 10, 'lá'),
(@r, 'Muối (sơ chế)', 1, 'muỗng canh');
INSERT INTO instructions (recipe_id, step_number, description) VALUES
(@r, 1, 'Thui chân giò: dùng kẹp gắp hơ phần da trực tiếp trên lửa bếp gas 3–5 phút, xoay đều đến khi da vàng sém và lông cháy hết. Bước này tạo mùi thơm và màu vàng đặc trưng của giả cầy. Nếu không có bếp gas thì bỏ qua bước này, chỉ cần cạo lông thật kỹ.'),
(@r, 2, 'Ngâm chân giò vào nước ấm, dùng dao cạo sạch lớp cháy đen trên da đến khi da vàng óng. Chà với 1 muỗng canh muối, rửa sạch, chặt miếng khoảng 4 cm (khi mua ở chợ có thể nhờ người bán chặt sẵn).'),
(@r, 3, 'Lọc mẻ: dằm 3 muỗng canh mẻ với 100 ml nước, lọc qua rây lấy nước, bỏ bã.'),
(@r, 4, 'Riềng và nghệ gọt vỏ, giã nhuyễn hoặc băm thật nhỏ. Sả, hành tím và tỏi băm nhỏ.'),
(@r, 5, 'Ướp chân giò với riềng, nghệ, sả, hành tỏi, nước mẻ, 1 muỗng canh mắm tôm, 1 muỗng canh nước mắm và 1 muỗng cà phê đường. Trộn đều, ướp ít nhất 1 giờ (ướp qua đêm trong tủ lạnh càng thấm).'),
(@r, 6, 'Đun 1 muỗng canh dầu trong nồi ở lửa vừa, cho chân giò cùng phần gia vị ướp vào đảo 5–7 phút đến khi thịt săn lại, da chuyển vàng và dậy mùi riềng mẻ.'),
(@r, 7, 'Đổ 700 ml nước vào gần ngập thịt, đun sôi, hớt bọt rồi hạ lửa nhỏ, đậy hé nắp, om 50–60 phút, thỉnh thoảng đảo để không bén đáy nồi. Chân giò được khi da mềm, xiên đũa qua dễ dàng và nước om đã sánh lại.'),
(@r, 8, 'Nếm lại: thiếu chua thì thêm chút nước mẻ, nhạt thì thêm nước mắm. Thái lá lốt thành sợi, rắc lên rồi tắt bếp. Ăn nóng với bún hoặc cơm. Mắm tôm lúc sống có mùi rất mạnh, nhưng khi om chín sẽ dịu và thơm.');

-- 16. Đậu phụ sốt cà chua
INSERT INTO recipes (title, description, image_url, prep_time, cook_time, servings, calories, protein_g, carbs_g, fat_g) VALUES
('Đậu phụ sốt cà chua', 'Đậu phụ rán vàng sốt cà chua và hành lá, món rẻ, dễ làm và có thể nấu chay.',
 'https://images.pexels.com/photos/20943933/pexels-photo-20943933.jpeg?auto=compress&cs=tinysrgb&w=1080&h=810&fit=crop',
 10, 20, 3, 240, 14.0, 8.5, 17.5);
SET @r = LAST_INSERT_ID();
INSERT INTO ingredients (recipe_id, name, quantity, unit) VALUES
(@r, 'Đậu phụ', 500, 'g'),
(@r, 'Cà chua', 3, 'quả'),
(@r, 'Hành lá', 3, 'cây'),
(@r, 'Hành tím', 1, 'củ'),
(@r, 'Dầu ăn', 3, 'muỗng canh'),
(@r, 'Nước mắm (ăn chay thì dùng nước tương)', 1, 'muỗng canh'),
(@r, 'Đường', 1, 'muỗng cà phê'),
(@r, 'Muối', 0.5, 'muỗng cà phê'),
(@r, 'Tiêu xay', 0.25, 'muỗng cà phê');
INSERT INTO instructions (recipe_id, step_number, description) VALUES
(@r, 1, 'Đậu phụ cắt miếng vuông khoảng 3 cm, xếp lên khăn giấy cho ráo nước 5 phút. Đậu khô thì khi rán ít bắn dầu và vỏ giòn hơn.'),
(@r, 2, 'Cà chua thái hạt lựu nhỏ. Hành tím băm. Hành lá thái nhỏ, để riêng phần gốc trắng.'),
(@r, 3, 'Rán đậu: đun 3 muỗng canh dầu trong chảo chống dính ở lửa vừa. Thả thử một miếng đậu, thấy dầu sủi bọt quanh miếng đậu là đủ nóng. Xếp đậu thành một lớp, rán mỗi mặt 2–3 phút. Chỉ lật khi mặt dưới đã vàng, lật sớm đậu dễ dính chảo và vỡ. Vớt đậu ra đĩa lót giấy thấm dầu.'),
(@r, 4, 'Chắt bớt dầu trong chảo, chỉ để lại khoảng 1 muỗng canh. Phi thơm hành tím và phần hành trắng, cho cà chua vào cùng 1/2 muỗng cà phê muối, xào ở lửa vừa 4–5 phút, ấn nhẹ cho cà chua nát nhừ thành sốt.'),
(@r, 5, 'Thêm 100 ml nước, 1 muỗng canh nước mắm (hoặc nước tương) và 1 muỗng cà phê đường, đun sôi.'),
(@r, 6, 'Cho đậu vào, dùng muỗng rưới sốt lên mặt đậu, đun lửa nhỏ 5 phút cho đậu thấm sốt. Đảo nhẹ tay để đậu không vỡ. Sốt sánh lại là được.'),
(@r, 7, 'Nếm lại, rắc hành lá và tiêu rồi tắt bếp. Ăn nóng với cơm.');

-- 17. Bò xào súp lơ
INSERT INTO recipes (title, description, image_url, prep_time, cook_time, servings, calories, protein_g, carbs_g, fat_g) VALUES
('Bò xào súp lơ', 'Thịt bò mềm xào nhanh với súp lơ xanh giòn và cà rốt, có đủ cả đạm lẫn rau.',
 'https://images.pexels.com/photos/36477074/pexels-photo-36477074.jpeg?auto=compress&cs=tinysrgb&w=1080&h=810&fit=crop',
 25, 10, 2, 350, 30.0, 16.0, 18.5);
SET @r = LAST_INSERT_ID();
INSERT INTO ingredients (recipe_id, name, quantity, unit) VALUES
(@r, 'Thịt bò thăn', 250, 'g'),
(@r, 'Súp lơ xanh', 300, 'g'),
(@r, 'Cà rốt', 0.5, 'củ'),
(@r, 'Tỏi', 3, 'tép'),
(@r, 'Dầu ăn', 1.5, 'muỗng canh'),
(@r, 'Dầu hào', 1, 'muỗng canh'),
(@r, 'Nước mắm', 1, 'muỗng cà phê'),
(@r, 'Đường', 0.5, 'muỗng cà phê'),
(@r, 'Tiêu xay', 0.5, 'muỗng cà phê'),
(@r, 'Bột năng', 1, 'muỗng cà phê'),
(@r, 'Muối', 1, 'muỗng cà phê');
INSERT INTO instructions (recipe_id, step_number, description) VALUES
(@r, 1, 'Súp lơ cắt thành từng bông nhỏ vừa ăn, phần cuống gọt vỏ rồi thái lát. Ngâm súp lơ trong nước pha 1/2 muỗng cà phê muối 10 phút cho sạch sâu bọ trong bông, rồi rửa lại. Cà rốt thái lát mỏng, tỏi băm.'),
(@r, 2, 'Thịt bò thái lát mỏng 2–3 mm theo chiều cắt ngang thớ thịt (để ngăn đá 20 phút trước sẽ dễ thái hơn). Ướp với một nửa phần tỏi, 1/2 muỗng canh dầu hào, 1/2 muỗng cà phê tiêu, 1 muỗng cà phê bột năng và 1/2 muỗng canh dầu ăn trong 15 phút. Bột năng và dầu giúp thịt mềm, không bị ra nước khi xào.'),
(@r, 3, 'Chần súp lơ và cà rốt trong nước sôi có 1/2 muỗng cà phê muối khoảng 1–2 phút đến khi súp lơ xanh đậm, vớt ra thả vào nước lạnh rồi để ráo.'),
(@r, 4, 'Xào bò: đun chảo thật nóng ở lửa lớn với 1/2 muỗng canh dầu, cho bò vào dàn đều, để yên 30 giây rồi đảo nhanh khoảng 1 phút đến khi thịt vừa đổi màu (bên trong còn hơi hồng). Múc thịt ra ngay để không bị dai.'),
(@r, 5, 'Thêm 1/2 muỗng canh dầu, phi phần tỏi còn lại, cho súp lơ và cà rốt vào đảo ở lửa lớn 2 phút. Nêm 1/2 muỗng canh dầu hào còn lại, 1 muỗng cà phê nước mắm, 1/2 muỗng cà phê đường và 2 muỗng canh nước để rau không bị khô.'),
(@r, 6, 'Cho thịt bò vào lại chảo, đảo đều 30 giây cho thấm sốt rồi tắt bếp. Ăn nóng với cơm.');

-- 18. Bò kho
INSERT INTO recipes (title, description, image_url, prep_time, cook_time, servings, calories, protein_g, carbs_g, fat_g) VALUES
('Bò kho', 'Bò kho mềm nhừ thơm sả, hồi, quế, nước sốt đỏ cam, ăn với bánh mì hoặc hủ tiếu.',
 'https://images.pexels.com/photos/2664221/pexels-photo-2664221.jpeg?auto=compress&cs=tinysrgb&w=1080&h=810&fit=crop',
 90, 125, 4, 370, 32.0, 15.0, 20.0);
SET @r = LAST_INSERT_ID();
INSERT INTO ingredients (recipe_id, name, quantity, unit) VALUES
(@r, 'Bắp bò hoặc nạm bò', 800, 'g'),
(@r, 'Cà rốt', 2, 'củ'),
(@r, 'Sả', 3, 'cây'),
(@r, 'Hành tím', 3, 'củ'),
(@r, 'Tỏi', 4, 'tép'),
(@r, 'Gừng', 1, 'nhánh'),
(@r, 'Hoa hồi', 3, 'bông'),
(@r, 'Quế', 1, 'thanh'),
(@r, 'Gia vị bò kho (gói khoảng 10 g)', 1, 'gói'),
(@r, 'Nước mắm', 3, 'muỗng canh'),
(@r, 'Đường', 1, 'muỗng canh'),
(@r, 'Hạt điều màu', 1, 'muỗng canh'),
(@r, 'Dầu ăn', 3, 'muỗng canh'),
(@r, 'Nước dừa tươi', 500, 'ml'),
(@r, 'Nước lọc', 500, 'ml'),
(@r, 'Muối', 1, 'muỗng cà phê'),
(@r, 'Húng quế, ngò gai', 30, 'g');
INSERT INTO instructions (recipe_id, step_number, description) VALUES
(@r, 1, 'Rửa thịt với nước pha 1 muỗng cà phê muối, chần trong nồi nước sôi 3 phút rồi rửa lại. Cắt thịt thành miếng vuông khoảng 4 cm (thịt sẽ co lại khi hầm).'),
(@r, 2, 'Sả: 2 cây băm nhỏ, 1 cây cắt khúc và đập dập. Băm nhỏ hành tím, tỏi và gừng, để riêng ra 1 muỗng canh hỗn hợp này để phi.'),
(@r, 3, 'Ướp thịt với sả băm, phần hành tỏi gừng còn lại, gói gia vị bò kho, 2 muỗng canh nước mắm và 1 muỗng canh đường. Trộn đều, ướp ít nhất 1 giờ (để tủ lạnh qua đêm sẽ càng thấm).'),
(@r, 4, 'Làm dầu điều: đun 3 muỗng canh dầu ở lửa nhỏ với hạt điều màu khoảng 1–2 phút, khi dầu chuyển đỏ thì vớt bỏ hạt.'),
(@r, 5, 'Phi phần hành tỏi để riêng trong dầu điều đến khi thơm. Cho thịt vào xào ở lửa vừa lớn 5–7 phút đến khi thịt săn lại và ngấm màu đỏ.'),
(@r, 6, 'Rang sơ hoa hồi và quế trong chảo khô 1 phút cho thơm. Đổ 500 ml nước dừa và 500 ml nước lọc vào nồi thịt, thêm sả đập dập, hồi và quế. Đun sôi, hớt bọt, rồi hạ lửa nhỏ, đậy hé nắp và hầm khoảng 1 giờ 30 phút. Thỉnh thoảng khuấy nhẹ, nếu nước cạn quá thì thêm nước sôi.'),
(@r, 7, 'Cà rốt gọt vỏ, cắt khúc xéo dày khoảng 2 cm. Khi xiên đũa vào thịt thấy mềm thì cho cà rốt vào nấu thêm 15–20 phút, đến khi cà rốt mềm (xiên đũa qua dễ) nhưng chưa nát.'),
(@r, 8, 'Vớt hồi, quế và sả ra bỏ. Nếm lại, nhạt thì thêm 1 muỗng canh nước mắm còn lại. Nước kho sánh nhẹ, có màu đỏ cam. Ăn với bánh mì, bún hoặc cơm, kèm húng quế và ngò gai.');

-- 19. Cơm rang cải bò
INSERT INTO recipes (title, description, image_url, prep_time, cook_time, servings, calories, protein_g, carbs_g, fat_g) VALUES
('Cơm rang cải bò', 'Cơm rang kiểu Hà Nội với thịt bò mềm, dưa cải chua và cà chua, hạt cơm khô tơi, đậm vị.',
 'https://images.unsplash.com/photo-1715854501867-5533189a5e71?w=1080&h=810&q=80&auto=format&fit=crop',
 20, 15, 2, 540, 22.0, 68.0, 19.5);
SET @r = LAST_INSERT_ID();
INSERT INTO ingredients (recipe_id, name, quantity, unit) VALUES
(@r, 'Cơm nguội (để tủ lạnh qua đêm)', 400, 'g'),
(@r, 'Thịt bò thăn', 150, 'g'),
(@r, 'Dưa cải chua', 200, 'g'),
(@r, 'Cà chua', 1, 'quả'),
(@r, 'Tỏi', 3, 'tép'),
(@r, 'Hành tím', 2, 'củ'),
(@r, 'Hành lá', 2, 'cây'),
(@r, 'Dầu ăn', 2.5, 'muỗng canh'),
(@r, 'Dầu hào', 0.5, 'muỗng canh'),
(@r, 'Nước mắm', 1, 'muỗng canh'),
(@r, 'Đường', 1, 'muỗng cà phê'),
(@r, 'Bột năng', 1, 'muỗng cà phê'),
(@r, 'Tiêu xay', 0.5, 'muỗng cà phê');
INSERT INTO instructions (recipe_id, step_number, description) VALUES
(@r, 1, 'Dùng cơm nguội, tốt nhất là cơm nấu từ hôm trước và để tủ lạnh. Đeo găng tay, bóp cho các hạt cơm tơi ra. Cơm mới nấu còn ẩm sẽ bị dính và nhão khi rang.'),
(@r, 2, 'Dưa cải chua rửa qua 2 lần nước cho bớt chua và mặn, vắt thật ráo, cắt khúc 1–2 cm. Nếm thử, nếu dưa còn chua gắt thì ngâm nước thêm 10 phút rồi vắt lại.'),
(@r, 3, 'Thịt bò thái lát mỏng theo chiều cắt ngang thớ thịt. Ướp với một nửa phần tỏi băm, 1/2 muỗng canh dầu hào, một ít tiêu, 1 muỗng cà phê bột năng và 1 muỗng cà phê dầu ăn trong 15 phút để thịt mềm.'),
(@r, 4, 'Cà chua bổ múi cau. Hành tím và phần tỏi còn lại băm nhỏ. Hành lá thái nhỏ.'),
(@r, 5, 'Xào bò: đun chảo thật nóng ở lửa lớn với 1/2 muỗng canh dầu, cho bò vào dàn đều, để yên 30 giây rồi đảo nhanh khoảng 1 phút đến khi thịt vừa chín tái. Múc ra ngay để thịt không bị dai.'),
(@r, 6, 'Xào dưa: thêm 1/2 muỗng canh dầu, phi hành tím và tỏi đến khi thơm, cho dưa và cà chua vào xào ở lửa lớn 3–4 phút đến khi dưa ráo nước và cà chua mềm. Nêm 1 muỗng cà phê đường để dưa bớt chua, rồi múc ra.'),
(@r, 7, 'Rang cơm: thêm khoảng 1 muỗng canh dầu, để lửa lớn, cho cơm vào. Dùng xẻng dàn mỏng và ấn cho cơm tơi, xen kẽ đảo đều và để yên trong 4–5 phút, đến khi hạt cơm khô, săn và nghe tiếng lách tách. Rưới 1 muỗng canh nước mắm quanh thành chảo, đảo đều.'),
(@r, 8, 'Cho dưa vào đảo cùng cơm khoảng 1 phút. Cuối cùng mới cho thịt bò vào để thịt không bị dai, rắc hành lá và tiêu, đảo 30 giây rồi tắt bếp. Ăn nóng, kèm dưa chuột.');

-- 20. Gà kho gừng
INSERT INTO recipes (title, description, image_url, prep_time, cook_time, servings, calories, protein_g, carbs_g, fat_g) VALUES
('Gà kho gừng', 'Gà kho với gừng và nước màu, thịt săn thấm vị, cay ấm mùi gừng.',
 'https://images.unsplash.com/photo-1609183480237-ccbb2d7c5772?w=1080&h=810&q=80&auto=format&fit=crop',
 30, 35, 3, 335, 24.0, 9.0, 22.0);
SET @r = LAST_INSERT_ID();
INSERT INTO ingredients (recipe_id, name, quantity, unit) VALUES
(@r, 'Thịt gà (đùi hoặc gà ta chặt miếng)', 600, 'g'),
(@r, 'Gừng', 50, 'g'),
(@r, 'Hành tím', 2, 'củ'),
(@r, 'Tỏi', 2, 'tép'),
(@r, 'Nước mắm', 2, 'muỗng canh'),
(@r, 'Đường', 1.5, 'muỗng canh'),
(@r, 'Dầu ăn', 1, 'muỗng canh'),
(@r, 'Tiêu xay', 0.5, 'muỗng cà phê'),
(@r, 'Muối', 1, 'muỗng cà phê'),
(@r, 'Nước lọc', 150, 'ml'),
(@r, 'Hành lá', 2, 'cây'),
(@r, 'Ớt tươi', 1, 'quả');
INSERT INTO instructions (recipe_id, step_number, description) VALUES
(@r, 1, 'Gừng cạo vỏ, lấy vài lát cùng 1 muỗng cà phê muối chà lên thịt gà để khử mùi, rồi rửa sạch. Chặt gà miếng vừa ăn khoảng 3–4 cm, để ráo.'),
(@r, 2, 'Phần gừng còn lại: một nửa băm nhỏ để ướp, một nửa thái sợi để kho. Hành tím, tỏi băm. Hành lá cắt khúc, ớt thái lát.'),
(@r, 3, 'Ướp gà với gừng băm, hành tỏi băm, 1,5 muỗng canh nước mắm, 1/2 muỗng canh đường và tiêu trong 20 phút.'),
(@r, 4, 'Thắng nước màu: cho 1 muỗng canh đường và 1 muỗng canh dầu vào nồi, đun lửa vừa, không khuấy. Khi đường chuyển màu nâu cánh gián (khoảng 3–4 phút) thì hạ lửa nhỏ ngay. Nếu đường chuyển đen và có mùi khét thì phải đổ đi làm lại.'),
(@r, 5, 'Cho gừng sợi vào đảo 30 giây đến khi thơm, rồi cho gà vào đảo đều 5 phút ở lửa vừa đến khi thịt săn lại và bắt màu nâu đều.'),
(@r, 6, 'Thêm 150 ml nước (ngập khoảng một nửa thịt gà), đun sôi rồi hạ lửa nhỏ, đậy nắp kho 20 phút, thỉnh thoảng đảo.'),
(@r, 7, 'Mở nắp, chỉnh lửa vừa, kho thêm 5–7 phút cho nước cạn bớt, sánh lại và bám vào thịt. Gà chín khi xiên vào miếng dày nhất không còn nước hồng chảy ra. Nếm lại, nhạt thì thêm 1/2 muỗng canh nước mắm còn lại.'),
(@r, 8, 'Rắc hành lá, ớt và tiêu rồi tắt bếp. Ăn nóng với cơm trắng.');

COMMIT;
