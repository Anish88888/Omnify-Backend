const Blog = require("../models/Blog");

exports.createBlog = async (req, res) => {
  const { title, content } = req.body;
  try {
    const blog = new Blog({ title, content, author: req.user.id });
    await blog.save();
    res.json(blog);
  } catch (err) {
    res.status(500).send("Server error");
  }
};

exports.getAllBlogs = async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = 5;
  try {
    const blogs = await Blog.find()
      .populate("author", "email")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);
    res.json(blogs);
  } catch (err) {
    res.status(500).send("Server error");
  }
};

exports.getBlogById = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id).populate("author", "email");
    if (!blog) return res.status(404).json({ msg: "Blog not found" });
    res.json(blog);
  } catch (err) {
    res.status(500).send("Server error");
  }
};

exports.updateBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog || blog.author.toString() !== req.user.id)
      return res.status(401).json({ msg: "Unauthorized" });

    const { title, content } = req.body;
    blog.title = title;
    blog.content = content;
    await blog.save();
    res.json(blog);
  } catch (err) {
    res.status(500).send("Server error");
  }
};

exports.deleteBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog || blog.author.toString() !== req.user.id)
      return res.status(401).json({ msg: "Unauthorized" });

    await blog.remove();
    res.json({ msg: "Blog deleted" });
  } catch (err) {
    res.status(500).send("Server error");
  }
};
