const Keyword = require('../models/Keyword');

// Tambah keyword
exports.addKeyword = async (req, res) => {
  try {
    const { companyId, keyword, response } = req.body;

    const newKeyword = new Keyword({ companyId, keyword, response });
    await newKeyword.save();

    res.status(201).json({ message: "Keyword berhasil ditambahkan", data: newKeyword });
  } catch (error) {
    res.status(500).json({ message: "Gagal menambah keyword", error: error.message });
  }
};

// Ambil semua keyword berdasarkan companyId
exports.getKeywordsByCompany = async (req, res) => {
  try {
    const { companyId } = req.params;
    const keywords = await Keyword.find({ companyId });

    res.status(200).json({ message: "Daftar keyword ditemukan", data: keywords });
  } catch (error) {
    res.status(500).json({ message: "Gagal mengambil keyword", error: error.message });
  }
};

// Update keyword
exports.updateKeyword = async (req, res) => {
  try {
    const { id } = req.params;
    const { keyword, response } = req.body;

    const updatedKeyword = await Keyword.findByIdAndUpdate(
      id,
      { keyword, response },
      { new: true }
    );

    if (!updatedKeyword) {
      return res.status(404).json({ message: "Keyword tidak ditemukan" });
    }

    res.status(200).json({ message: "Keyword berhasil diperbarui", data: updatedKeyword });
  } catch (error) {
    res.status(500).json({ message: "Gagal mengupdate keyword", error: error.message });
  }
};

// Hapus keyword
exports.deleteKeyword = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedKeyword = await Keyword.findByIdAndDelete(id);

    if (!deletedKeyword) {
      return res.status(404).json({ message: "Keyword tidak ditemukan" });
    }

    res.status(200).json({ message: "Keyword berhasil dihapus" });
  } catch (error) {
    res.status(500).json({ message: "Gagal menghapus keyword", error: error.message });
  }
};
